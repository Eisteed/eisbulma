document.addEventListener("DOMContentLoaded", () => {
    const panel = document.getElementById("floating-cart-panel");
    if (!panel || !window.eisbulma_cart_params?.wc_ajax_url) return;

    const { wc_ajax_url, floating_cart_nonce, i18n } = window.eisbulma_cart_params;
    const endpoint = action => wc_ajax_url.replace("%%endpoint%%", action);
    const overlay = document.getElementById("floating-cart-overlay");
    const status = panel.querySelector("[data-cart-status]");
    const footer = panel.querySelector(".buttons");
    const selector = "#floating-cart-contents";
    const contents = () => panel.querySelector(selector);
    const $body = window.jQuery?.(document.body);
    const form = document.querySelector("form.cart");
    const submit = form?.querySelector("button.single_add_to_cart_button[name='add-to-cart']");
    const pending = new Map();
    let updating = false;
    let adding = null;
    let refresh = null;
    let timer;

    if (submit) {
        submit.dataset.product_id = submit.value;
        submit.dataset.defaultText = submit.textContent.trim();
    }

    // The initial HTML and every WooCommerce fragment carry the same cart state.
    function syncCart() {
        const { count, total, quantities } = contents().dataset;
        const byProduct = JSON.parse(quantities);
        document.querySelectorAll(".cart-count-badge").forEach(badge => {
            badge.textContent = count;
            badge.style.display = Number(count) ? "" : "none";
        });
        document.getElementById("cart-total-display").textContent = total;
        const shopPage = document.body.matches(".woocommerce, .woocommerce-page, .woocommerce-cart, .woocommerce-checkout, .woocommerce-account");
        document.getElementById("floating-cart-icon").style.display = Number(count) || shopPage ? "" : "none";

        document.querySelectorAll("[data-product_id][data-default-text]").forEach(button => {
            const quantity = byProduct[button.dataset.product_id] || 0;
            button.textContent = quantity ? `${i18n.in_cart} (${quantity})` : button.dataset.defaultText;
            button.classList.toggle("added-to-cart", quantity > 0);
        });
    }

    function showCart() {
        panel.inert = false;
        panel.classList.add("is-active");
        overlay.style.display = "block";
    }

    function closeCart() {
        panel.inert = true;
        panel.classList.remove("is-active");
        overlay.style.display = "none";
    }

    function showStatus(message = "", error = false) {
        status.textContent = message;
        status.hidden = !message;
        status.classList.toggle("is-danger", error);
        status.classList.toggle("is-info", !error);
    }

    function setBusy(busy) {
        contents().inert = busy;
        footer.inert = busy || pending.size > 0;
        panel.setAttribute("aria-busy", String(busy));
        document.getElementById("cart-total-display").classList.toggle("is-skeleton", busy);
    }

    async function requestCart(action, fields, signal) {
        const response = await fetch(endpoint(action), {
            method: "POST",
            body: new URLSearchParams({ nonce: floating_cart_nonce, ...fields }),
            signal
        });
        const result = await response.json();
        if (!result.success || !result.data?.[selector]) throw new Error("Cart request failed");
        if (signal?.aborted) return;
        contents().outerHTML = result.data[selector];
        syncCart();
    }

    // Reconcile cached pages, history navigation and changes in another tab.
    async function refreshCart(force = false) {
        if (adding || updating || pending.size || refresh) return;
        const hash = document.cookie.match(/(?:^|;\s*)woocommerce_cart_hash=([^;]+)/)?.[1] || "";
        if (!force && contents().dataset.cartHash === hash) return;
        const controller = new AbortController();
        refresh = controller;
        setBusy(true);
        try {
            await requestCart("eisbulma_cart", {}, controller.signal);
            if (!force) showStatus();
        } catch (error) {
            if (!controller.signal.aborted) showStatus(i18n.error, true);
        } finally {
            if (refresh === controller) {
                refresh = null;
                setBusy(false);
            }
        }
    }

    document.getElementById("open-floating-cart").addEventListener("click", () => {
        showCart();
        refreshCart();
    });
    document.getElementById("close-floating-cart").addEventListener("click", closeCart);
    overlay.addEventListener("click", closeCart);
    window.addEventListener("pageshow", () => refreshCart());
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) refreshCart();
    });
    document.addEventListener("FloatingCartUpdated", () => refreshCart(true));

    // WooCommerce owns the loop click and replaces the fragments on added_to_cart.
    // Registering a second click handler here would submit the same product twice.
    function startAdd(button, quantity) {
        refresh?.abort();
        refresh = null;
        adding = button;
        panel.scrollTop = 0;
        button.classList.add("is-loading");
        const title = button.closest(".card")?.querySelector(".woocommerce-loop-product__title")
            || document.querySelector("h1.product_title");
        showStatus([i18n.adding, title && `${title.textContent.trim()} × ${quantity}`].filter(Boolean).join(" "));
        contents().hidden = contents().dataset.count === "0";
        setBusy(true);
        showCart();
    }

    function finishAdd(error = false) {
        adding?.classList.remove("is-loading", "loading");
        adding = null;
        contents().hidden = false;
        setBusy(false);
        showStatus(error ? i18n.error : "", error);
        if (error) refreshCart(true);
    }

    $body?.on("should_send_ajax_request.adding_to_cart", () => {
        if (adding || updating || pending.size) return false;
    });
    $body?.on("adding_to_cart", (event, button, data) => {
        if (button?.[0]) startAdd(button[0], data?.quantity || 1);
    });
    $body?.on("wc_fragments_loaded wc_fragments_refreshed", () => {
        syncCart();
        if (adding || updating || refresh) setBusy(true);
    });
    $body?.on("added_to_cart removed_from_cart", (event, fragments) => {
        // Wait until WooCommerce's own handler has replaced the HTML.
        queueMicrotask(() => {
            if (adding) finishAdd();
            if (!fragments?.[selector]) refreshCart(true);
        });
    });
    $body?.on("updated_wc_div", () => {
        if (!window.wc_cart_fragments_params) refreshCart();
    });
    if ($body) {
        window.jQuery(document).on("ajaxError", (event, xhr, settings) => {
            if (adding && new URL(settings.url, location.href).href === new URL(endpoint("add_to_cart"), location.href).href) {
                finishAdd(true);
            }
        });
    }

    // Product forms use the same endpoint and fragment handling as the catalog.
    if (form && $body && window.wc_add_to_cart_params) {
        form.addEventListener("submit", async event => {
            const button = form.querySelector(".single_add_to_cart_button");
            const variation = form.querySelector("input[name='variation_id']");
            const productId = variation ? variation.value : submit?.value;
            if (!button || !productId || productId === "0" || event.defaultPrevented) return;
            event.preventDefault();
            if (adding || updating || pending.size) return;

            const data = new FormData(form);
            data.delete("add-to-cart");
            data.set("product_id", productId);
            $body.trigger("adding_to_cart", [window.jQuery(button), Object.fromEntries(data)]);
            try {
                const response = await fetch(endpoint("add_to_cart"), { method: "POST", body: data });
                const result = await response.json();
                if (result.error && result.product_url) {
                    window.location.assign(result.product_url);
                    return;
                }
                if (!result.fragments) throw new Error("Missing cart fragments");
                $body.trigger("added_to_cart", [result.fragments, result.cart_hash]);
            } catch {
                // A lost response does not imply the add failed. Never resubmit it.
                finishAdd(true);
            }
        });
    }

    // Coalesce rapid clicks per line and serialize writes to the WooCommerce session.
    async function flushChanges() {
        if (updating || !pending.size) return;
        updating = true;
        setBusy(true);
        showStatus();
        try {
            for (const [key, quantity] of pending) {
                const action = quantity ? "eisbulma_cart_quantity" : "eisbulma_cart_remove";
                await requestCart(action, { cart_key: key, quantity });
                pending.delete(key);
                setBusy(true);
            }
        } catch {
            pending.clear();
            contents().querySelectorAll(".cart-item-quantity").forEach(input => input.value = input.defaultValue);
            showStatus(i18n.error, true);
        } finally {
            updating = false;
            setBusy(false);
        }
    }

    function changeQuantity(input, value) {
        const max = input.max === "" ? Infinity : Number(input.max);
        const quantity = Math.max(1, Math.min(max, parseInt(value, 10) || 1));
        input.value = quantity;
        if (input.value === input.defaultValue) pending.delete(input.dataset.cartKey);
        else pending.set(input.dataset.cartKey, quantity);
        footer.inert = pending.size > 0;
        clearTimeout(timer);
        timer = setTimeout(flushChanges, 200);
    }

    panel.addEventListener("change", event => {
        if (event.target.matches(".cart-item-quantity")) changeQuantity(event.target, event.target.value);
    });
    panel.addEventListener("click", event => {
        const button = event.target.closest(".quantity-plus, .quantity-minus, .remove-cart-item");
        if (!button) return;
        const input = button.closest(".cart-item").querySelector(".cart-item-quantity");
        if (button.matches(".remove-cart-item")) {
            pending.set(input.dataset.cartKey, 0);
            flushChanges();
        } else {
            const delta = button.matches(".quantity-plus") ? 1 : -1;
            changeQuantity(input, Number(input.value) + delta);
        }
    });

    syncCart();
    refreshCart();
});
