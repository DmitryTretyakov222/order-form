document.addEventListener("DOMContentLoaded", () => {
    const BASE_TOTAL = 5000;
    const STORAGE_KEY = "orderFormState";

    const orderButton = document.querySelector(".btn-order");

    const nameInput = document.querySelector("input[placeholder='* Имя']");
    const emailInput = document.querySelector("input[type='email']");
    const phoneInput = document.querySelector("input[type='tel']");
    const cityInput = document.querySelectorAll(".input-field input")[3];
    const addressInput = document.querySelectorAll(".input-field input")[4];
    const regionSelect = document.querySelector(".select-field select");
    const commentInput = document.querySelector(".comment-field textarea");

    const deliveryInfo = document.querySelector(".delivery-info");
    const pickupInfo = document.querySelector(".pickup-info");
    const deliveryErrorText = document.querySelector(".delivery-error-text");

    const amountValue = document.querySelector(".amount-value");

    const transportBtn = document.querySelector(".btn-transport");
    const pickupBtn = document.querySelector(".btn-pickup");

    const deliveryRadios = document.querySelectorAll("input[name='delivery']");
    const paymentRadios = document.querySelectorAll("input[name='payment']");

    const paymentMethods = document.querySelector(".payment-payment-methods");
    const paymentErrorText = document.querySelector(".payment-error-text");

    //маска телефона
    function setPhoneMask(input) {
        input.addEventListener("input", format);
        input.addEventListener("focus", format);
        input.addEventListener("blur", format);

        function format() {
            let digits = input.value.replace(/\D/g, "");

            if (digits.startsWith("8")) {
                digits = "7" + digits.slice(1);
            }
            if (!digits.startsWith("7")) {
                digits = "7" + digits;
            }

            let result = "+7 (";
            result += digits.substring(1, 4);
            if (digits.length >= 4) result += ") " + digits.substring(4, 7);
            if (digits.length >= 7) result += " " + digits.substring(7, 9);
            if (digits.length >= 9) result += " " + digits.substring(9, 11);

            input.value = result;
        }
    }

    setPhoneMask(phoneInput);

    function updateTotal() {
        let total = BASE_TOTAL;
        const selected = document.querySelector("input[name='delivery']:checked");
        if (selected) total += Number(selected.value);

        amountValue.textContent = total.toLocaleString("ru-RU") + " ₽";
    }

    //сохранить состояние
    function saveState() {
        const state = {
            name: nameInput.value,
            email: emailInput.value,
            phone: phoneInput.value,
            city: cityInput.value,
            address: addressInput.value,
            region: regionSelect.value,
            comment: commentInput.value,
            deliveryValue: document.querySelector("input[name='delivery']:checked")?.value || "",
            paymentValue: document.querySelector("input[name='payment']:checked")?.value || "",
            deliveryMode: pickupInfo.style.display === "block" ? "pickup" : "transport"
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    //восстановить состояние
    function restoreState() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            transportBtn.classList.add("active");
            updateTotal();
            return;
        }

        const state = JSON.parse(raw);

        nameInput.value = state.name || "";
        emailInput.value = state.email || "";
        phoneInput.value = state.phone || "";
        cityInput.value = state.city || "";
        addressInput.value = state.address || "";
        regionSelect.value = state.region || "";
        commentInput.value = state.comment || "";

        if (state.deliveryMode === "pickup") {
            pickupBtn.classList.add("active");
            transportBtn.classList.remove("active");

            document.querySelectorAll(".zone-item").forEach(el => el.style.display = "none");
            pickupInfo.style.display = "block";
        } else {
            transportBtn.classList.add("active");
            pickupBtn.classList.remove("active");

            document.querySelectorAll(".zone-item").forEach(el => el.style.display = "flex");
            pickupInfo.style.display = "none";
        }

        deliveryRadios.forEach(r => {
            r.checked = r.value === state.deliveryValue;
            r.dataset.checked = r.checked ? "true" : "false";
        });

        paymentRadios.forEach(r => {
            r.checked = r.value === state.paymentValue;
            r.dataset.checked = r.checked ? "true" : "false";
        });

        updateTotal();
    }

    //радио кнопка
    function toggleRadio(radioGroup) {
        radioGroup.forEach(radio => {
            radio.dataset.checked = "false";

            radio.addEventListener("click", function () {
                if (this.dataset.checked === "true") {
                    this.checked = false;
                    this.dataset.checked = "false";
                } else {
                    radioGroup.forEach(r => r.dataset.checked = "false");
                    this.checked = true;
                    this.dataset.checked = "true";
                }

                updateTotal();
                saveState();
            });
        });
    }

    toggleRadio(deliveryRadios);
    toggleRadio(paymentRadios);

    //доставка
    transportBtn.addEventListener("click", () => {
        transportBtn.classList.add("active");
        pickupBtn.classList.remove("active");

        document.querySelectorAll(".zone-item").forEach(el => el.style.display = "flex");
        pickupInfo.style.display = "none";

        deliveryRadios.forEach(r => {
            r.checked = false;
            r.dataset.checked = "false";
        });

        updateTotal();
        saveState();
    });

    pickupBtn.addEventListener("click", () => {
        pickupBtn.classList.add("active");
        transportBtn.classList.remove("active");

        document.querySelectorAll(".zone-item").forEach(el => el.style.display = "none");
        pickupInfo.style.display = "block";

        const pickupRadio = pickupInfo.querySelector("input[name='delivery']");

        deliveryRadios.forEach(r => {
            r.checked = false;
            r.dataset.checked = "false";
        });

        pickupRadio.checked = true;
        pickupRadio.dataset.checked = "true";

        updateTotal();
        saveState();
    });

    [nameInput, emailInput, phoneInput, cityInput, addressInput, regionSelect, commentInput]
        .forEach(el => {
            el.addEventListener("input", saveState);
            el.addEventListener("change", saveState);
        });

    //валидация
    function showError(element, message) {
        element.classList.add("input-error");

        const error = document.createElement("div");
        error.className = "error-text";
        error.textContent = message;

        element.insertAdjacentElement("afterend", error);
    }

    function validate(input, condition, message) {
        if (!condition) {
            showError(input.parentElement, message);
            return false;
        }
        return true;
    }

    function clearErrors() {
        document.querySelectorAll(".error-text").forEach(e => e.remove());
        document.querySelectorAll(".input-error").forEach(e => e.classList.remove("input-error"));

        deliveryInfo.classList.remove("delivery-error");
        paymentMethods.classList.remove("delivery-error");

        deliveryErrorText.style.display = "none";
        paymentErrorText.style.display = "none";
    }

    //заказы
    orderButton.addEventListener("click", (e) => {
        e.preventDefault();
        clearErrors();

        let isValid = true;

        isValid = validate(nameInput, nameInput.value.trim().length >= 2, "Имя должно быть минимум 2 символа") && isValid;

        isValid = validate(
            emailInput,
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value),
            "Введите корректный email"
        ) && isValid;

        const digits = phoneInput.value.replace(/\D/g, "");
        isValid = validate(
            phoneInput,
            digits.length === 11 && digits.startsWith("7"),
            "Введите корректный телефон"
        ) && isValid;

        isValid = validate(cityInput, cityInput.value.trim().length >= 2, "Введите город") && isValid;
        isValid = validate(addressInput, addressInput.value.trim().length >= 5, "Введите адрес") && isValid;

        if (!regionSelect.value) {
            showError(regionSelect.parentElement, "Выберите регион");
            isValid = false;
        }

        if (!document.querySelector("input[name='delivery']:checked")) {
            deliveryInfo.classList.add("delivery-error");
            deliveryErrorText.style.display = "block";
            isValid = false;
        }

        if (!document.querySelector("input[name='payment']:checked")) {
            paymentMethods.classList.add("delivery-error");
            paymentErrorText.style.display = "block";
            isValid = false;
        }

        if (isValid) {
            updateTotal();
            saveState();
            alert("Заказ успешно оформлен!");
        }
    });

    restoreState();
});