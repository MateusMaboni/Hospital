const seta = document.querySelector(".seta");

if (seta) {
    seta.addEventListener("click", () => {
        history.back();
    });
}