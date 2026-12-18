(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const toEnglishDigits = value => value
        .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
        .trim();

    function validatePhone(value) {
        return /^09\d{9}$/.test(
            toEnglishDigits(value).replace(/[\s()-]/g, "")
        );
    }

    function validateEmail(value) {
        const email = value.trim();

        if (email.length > 254 || /\s/.test(email)) return false;

        const parts = email.split("@");
        if (parts.length !== 2) return false;

        const [local, domain] = parts;

        if (
            !local || local.length > 64 ||
            local.startsWith(".") || local.endsWith(".") ||
            local.includes("..") ||
            !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)
        ) return false;

        if (!domain || domain.length > 253) return false;

        const labels = domain.split(".");

        if (labels.some(label =>
            !label || label.length > 63 ||
            label.startsWith("-") || label.endsWith("-") ||
            !/^[a-z0-9-]+$/i.test(label)
        )) return false;

        if (!/^[a-z]{2,63}$/i.test(labels.at(-1))) return false;

        return ![
            "example.com", "example.org", "example.net",
            "test.com", "invalid.com", "email.com"
        ].includes(domain.toLowerCase());
    }

    function setMessage(id, message) {
        const element = $(id);
        if (!element) return;

        element.textContent = message;
        element.classList.toggle("message-error", Boolean(message));
        element.classList.remove("message-success");
        element.style.color = message ? "#c62828" : "";
    }

    function setFieldState(input, valid, showError = true) {
        input.classList.toggle("is-valid", valid);
        input.classList.toggle("is-invalid", !valid && showError);

        if (valid || !showError) {
            input.removeAttribute("aria-invalid");
        } else {
            input.setAttribute("aria-invalid", "true");
        }
    }

    function validateField(input, valid, messageId, message) {
        const touched = input.dataset.touched === "true";

        setFieldState(input, valid, touched);
        setMessage(messageId, touched && !valid ? message : "");

        return valid;
    }

    function touch(input) {
        input.dataset.touched = "true";
    }

    const loginForm = $("loginForm");

    if (loginForm) {
        const identifier = $("loginIdentifier");
        const password = $("password");

        function checkIdentifier() {
            const value = identifier.value.trim();
            const normalized = toEnglishDigits(value);

            const isPhone =
                normalized.startsWith("09") ||
                /^[۰-۹٠-٩\s()-]+$/.test(value);

            const valid = value && (
                isPhone ? validatePhone(value) : validateEmail(value)
            );

            const message = !value
                ? "شماره تلفن یا ایمیل را وارد کنید."
                : isPhone
                    ? "شماره موبایل معتبر نیست."
                    : "ایمیل معتبر وارد کنید.";

            return validateField(
                identifier, Boolean(valid),
                "identifierMessage", message
            );
        }

        function checkPassword() {
            return validateField(
                password,
                password.value.length > 0,
                "passwordMessage",
                "رمز عبور را وارد کنید."
            );
        }

        [identifier, password].forEach(input => {
            input.addEventListener("input", () => {
                touch(input);

                if (input === identifier) checkIdentifier();
                else checkPassword();
            });

            input.addEventListener("blur", () => {
                touch(input);

                if (input === identifier) checkIdentifier();
                else checkPassword();
            });
        });

        loginForm.addEventListener("submit", event => {
            event.preventDefault();

            [identifier, password].forEach(touch);

            const valid =
                checkIdentifier() & checkPassword();

            if (valid) {
                setMessage("formMessage", "");
            } else {
                setMessage(
                    "formMessage",
                    "لطفاً اطلاعات واردشده را بررسی کنید."
                );
            }
        });
    }

    const signupForm = $("signupForm");

    if (signupForm) {
        const fullName = $("fullName");
        const phone = $("phone");
        const email = $("email");
        const password = $("password");
        const repeatPassword = $("repeatPassword");
        const terms = $("acceptTerms");

        function checkName() {
            return validateField(
                fullName,
                fullName.value.trim().length >= 5,
                "nameMessage",
                "نام و نام خانوادگی باید حداقل ۵ کاراکتر باشد."
            );
        }

        function checkPhone() {
            return validateField(
                phone,
                validatePhone(phone.value),
                "phoneMessage",
                "شماره موبایل باید ۱۱ رقم باشد و با 09 شروع شود."
            );
        }

        function checkEmail() {
            return validateField(
                email,
                validateEmail(email.value),
                "emailMessage",
                "ایمیل معتبر وارد کنید."
            );
        }

        function checkPassword() {
            return validateField(
                password,
                password.value.length >= 8,
                "passwordMessage",
                "رمز عبور باید حداقل ۸ کاراکتر باشد."
            );
        }

        function checkRepeatPassword() {
            return validateField(
                repeatPassword,
                repeatPassword.value.length > 0 &&
                repeatPassword.value === password.value,
                "repeatPasswordMessage",
                "تکرار رمز عبور با رمز اصلی یکسان نیست."
            );
        }

        const fields = [
            fullName, phone, email, password, repeatPassword
        ];

        function checkAllFields() {
            return [
                checkName(),
                checkPhone(),
                checkEmail(),
                checkPassword(),
                checkRepeatPassword()
            ].every(Boolean);
        }

        fields.forEach(input => {
            input.addEventListener("input", () => {
                touch(input);

                if (input === fullName) checkName();
                if (input === phone) checkPhone();
                if (input === email) checkEmail();

                if (input === password) {
                    checkPassword();

                    if (repeatPassword.value) {
                        touch(repeatPassword);
                        checkRepeatPassword();
                    }
                }

                if (input === repeatPassword) {
                    checkRepeatPassword();
                }
            });

            input.addEventListener("blur", () => {
                touch(input);

                if (input === fullName) checkName();
                if (input === phone) checkPhone();
                if (input === email) checkEmail();
                if (input === password) checkPassword();
                if (input === repeatPassword) checkRepeatPassword();
            });
        });

        terms.addEventListener("change", () => {
            setMessage(
                "termsMessage",
                terms.checked ? "" : "برای ادامه باید قوانین سایت را بپذیرید."
            );
        });

        
        signupForm.addEventListener("submit", event => {
         event.preventDefault();

         fields.forEach(touch);

         const fieldsValid = checkAllFields();
         const termsValid = terms.checked;

         setMessage(
          "termsMessage",
           termsValid ? "" : "برای ادامه باید قوانین سایت را بپذیرید."
        );

        if (fieldsValid && termsValid) {
           setMessage("formMessage", "");
           window.location.href = "index.html";
           } else {
             setMessage(
              "formMessage",
              "لطفاً اطلاعات واردشده را بررسی کنید."
         );
     }
});

}


    document.querySelectorAll(".password-toggle").forEach(icon => {
        function togglePassword() {
            const input = icon.parentElement.querySelector(
                "input[type='password'], input[type='text']"
            );

            if (!input) return;

            const showing = input.type === "text";

            input.type = showing ? "password" : "text";

            icon.classList.toggle("bi-eye-fill", showing);
            icon.classList.toggle("bi-eye-slash-fill", !showing);
        }

        icon.addEventListener("click", togglePassword);

        icon.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                togglePassword();
            }
        });
    });

    document.querySelectorAll(".close-form").forEach(button => {
        button.addEventListener("click", () => {
            if (history.length > 1) {
                history.back();
            } else {
                window.location.href = "index.html";
            }
        });
    });
})
();
