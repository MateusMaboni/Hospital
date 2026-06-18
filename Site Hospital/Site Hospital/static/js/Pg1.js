const campoCodigo = document.querySelector(".campo-codigo");
const botao = document.querySelector(".botao");
const seta = document.querySelector(".seta");

if (seta) {
    seta.addEventListener("click", () => history.back());
}

if (campoCodigo) {

    campoCodigo.addEventListener("input", () => {
        campoCodigo.value = campoCodigo.value.replace(/\D/g, "");
    });

    campoCodigo.addEventListener("keydown", (e) => {
        if (e.key === "Enter") consultar();
    });
}

if (botao) {
    botao.addEventListener("click", consultar);
}

function consultar() {

    const codigo = campoCodigo.value.trim();

    if (!codigo) {
        alert("Informe o código");
        return;
    }

    window.location.href = `/acompanhamento?codigo=${codigo}`;
}