const form = document.getElementById("formRegistro");
const statusEl = document.getElementById("status");
const btn = document.getElementById("btnEnviar");

let a = 0, b = 0;

function generarCaptcha() {
    a = Math.floor(Math.random() * 9) + 1;
    b = Math.floor(Math.random() * 9) + 1;
    document.getElementById("captchaPregunta").textContent = `${a} + ${b} = ?`;
}
generarCaptcha();

function mostrarError(nombre, mensaje) {
    const el = document.querySelector(`[data-error-for="${nombre}"]`);
    if (el) el.textContent = mensaje || "";
}

function limpiarErrores() {
    document.querySelectorAll(".error").forEach(e => e.textContent = "");
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    limpiarErrores();
    statusEl.textContent = "";

    let valido = true;

    const inputs = form.querySelectorAll("input");

    inputs.forEach(input => {
        if (input.name === "website") return;
        if (!input.checkValidity()) {
            valido = false;
            mostrarError(input.name, "Campo inválido o incompleto.");
        }
    });

    const pass = password.value;
    const pass2 = password2.value;

    if (pass !== pass2) {
        valido = false;
        mostrarError("password2", "Las contraseñas no coinciden.");
    }

    const captchaValor = Number(document.getElementById("captcha").value);

    if (captchaValor !== a + b) {
        valido = false;
        mostrarError("captcha", "Respuesta incorrecta.");
        generarCaptcha();
    }

    if (!valido) {
        statusEl.textContent = "Corrige los errores.";
        return;
    }

    btn.disabled = true;
    statusEl.textContent = "Enviando...";

    try {
        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                nombre: nombre.value,
                email: email.value,
                telefono: telefono.value,
                password: pass,
                password2: pass2,
                terminos: terminos.checked,
                website: website.value,
                captcha: captchaValor,
                captchaExpected: a + b
            })
        });

        const data = await res.json();

        if (!res.ok) {
            statusEl.textContent = data.message;
            if (data.errors) {
                Object.entries(data.errors).forEach(([campo, msg]) => {
                    mostrarError(campo, msg);
                });
            }
        } else {
            statusEl.textContent = "Registro exitoso.";
            form.reset();
            generarCaptcha();
        }

    } catch {
        statusEl.textContent = "Error de conexión.";
    }

    btn.disabled = false;
});