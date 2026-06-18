function entrar() {

    const crm = document.getElementById("crm").value;
    const senha = document.getElementById("senha").value;

    fetch("/login-medico", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `crm=${crm}&senha=${senha}`
    })
    .then(r => r.json())
    .then(data => {
        if (data.ok) {
            window.location.href = "/painel-medico";
        } else {
            alert("Login inválido");
        }
    });
}