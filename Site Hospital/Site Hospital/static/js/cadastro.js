document.addEventListener("DOMContentLoaded", () => {

    const campoCPF = document.querySelector("#cpf");
    const campoNome = document.querySelector("#nome");
    const botaoGerar = document.querySelector("#gerar");
    const botaoCodigo = document.querySelector("#btn-codigo");
    const seta = document.querySelector(".seta");

    console.log("JS carregou corretamente");

    // =========================
    // VOLTAR
    // =========================
    if (seta) {
        seta.addEventListener("click", () => window.location.href = "/");
    }

    // =========================
    // MÁSCARA CPF
    // =========================
    if (campoCPF) {
        campoCPF.addEventListener("input", () => {

            let v = campoCPF.value.replace(/\D/g, "").slice(0, 11);

            v = v.replace(/(\d{3})(\d)/, "$1.$2");
            v = v.replace(/(\d{3})(\d)/, "$1.$2");
            v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

            campoCPF.value = v;
        });
    }

    // =========================
    // GERAR ATENDIMENTO
    // =========================
    if (botaoGerar) {
        botaoGerar.addEventListener("click", () => {

            const nome = campoNome.value.trim();
            const cpf = campoCPF.value.trim();

            if (!nome || !cpf) {
                alert("Preencha nome e CPF");
                return;
            }

            console.log("Gerando atendimento:", nome, cpf);

            fetch("/cadastrar", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: `nome=${encodeURIComponent(nome)}&cpf=${encodeURIComponent(cpf)}`
            })
            .then(r => r.json())
            .then(data => {

                if (data.codigo) {
                    document.getElementById("resultado").style.display = "block";
                    document.getElementById("resultado").innerHTML =
                        "Seu código: <b>" + data.codigo + "</b>";
                } else {
                    alert("Erro ao gerar atendimento");
                }

            })
            .catch(err => {
                console.error(err);
                alert("Erro no servidor");
            });
        });
    }

    // =========================
    // JÁ TENHO CÓDIGO
    // =========================
    if (botaoCodigo) {
        botaoCodigo.addEventListener("click", () => {
            window.location.href = "/pg1";
        });
    }

});