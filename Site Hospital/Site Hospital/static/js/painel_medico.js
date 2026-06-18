function abrirCriarEtapa() {
    const box = document.getElementById("criarEtapaBox");
    box.style.display = box.style.display === "none" ? "flex" : "none";
}

function carregarEtapas() {
    fetch("/listar-etapas")
        .then(r => r.json())
        .then(data => {

            const select = document.getElementById("etapaSelect");

            select.innerHTML =
                '<option value="">Selecione uma etapa</option>';

            data.forEach(etapa => {

                const option =
                    document.createElement("option");

                option.value = etapa.id_etapa;
                option.textContent = etapa.nome_etapa;

                select.appendChild(option);
            });
        });
}

function criarEtapa() {

    const nome =
        document.getElementById("novaEtapa")
        .value
        .trim();

    if (!nome) {
        alert("Informe o nome da etapa");
        return;
    }

    fetch("/criar-etapa", {
        method: "POST",
        headers: {
            "Content-Type":
            "application/x-www-form-urlencoded"
        },
        body:
            `nome_etapa=${encodeURIComponent(nome)}`
    })
    .then(r => r.json())
    .then(data => {

        if (data.ok) {

            alert("Etapa criada!");

            document.getElementById(
                "novaEtapa"
            ).value = "";

            carregarEtapas();
        }
    });
}

function salvar() {

    const codigo =
        document.getElementById("codigo")
        .value
        .trim();

    const id_etapa =
        document.getElementById("etapaSelect")
        .value;

    const status =
        document.getElementById("status")
        .value;

    const descricao =
        document.getElementById("descricao")
        .value
        .trim();

    const estimativa =
        document.getElementById("estimativa")
        .value;

    if (!codigo || !id_etapa) {

        alert(
            "Preencha os campos obrigatórios"
        );

        return;
    }

    fetch("/atualizar-paciente", {
        method: "POST",
        headers: {
            "Content-Type":
            "application/x-www-form-urlencoded"
        },
        body:
            `codigo=${codigo}` +
            `&id_etapa=${id_etapa}` +
            `&status=${status}` +
            `&descricao=${encodeURIComponent(descricao)}` +
            `&estimativa=${estimativa}`
    })
    .then(r => r.json())
    .then(data => {

        if (data.ok) {

            alert(
                "Atualizado com sucesso!"
            );

            document.getElementById(
                "descricao"
            ).value = "";

            document.getElementById(
                "estimativa"
            ).value = "";
        }
    });
}

function buscarAndamentos() {

    const codigo =
        document.getElementById(
            "codigoBusca"
        ).value
        .trim();

    if (!codigo) {

        alert(
            "Informe o código do paciente"
        );

        return;
    }

    fetch(
        `/buscar-andamentos?codigo=${codigo}`
    )
    .then(r => r.json())
    .then(lista => {

        const select =
            document.getElementById(
                "andamentoSelect"
            );

        select.innerHTML =
            '<option value="">Selecione uma atualização</option>';

        lista.forEach(item => {

            const option =
                document.createElement("option");

            option.value =
                item.id_andamento;

            option.textContent =
                item.nome_etapa +
                " - " +
                item.status_etapa;

            select.appendChild(option);
        });
    });
}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        carregarEtapas();

        document
        .getElementById(
            "andamentoSelect"
        )
        .addEventListener(
            "change",
            () => {

                const id =
                    document.getElementById(
                        "andamentoSelect"
                    ).value;

                if (!id) return;

                fetch(
                    `/buscar-andamento?id=${id}`
                )
                .then(r => r.json())
                .then(dado => {

                    document.getElementById(
                        "editarDescricao"
                    ).value =
                        dado.descricao || "";

                    document.getElementById(
                        "editarStatus"
                    ).value =
                        dado.status_etapa;
                });
            }
        );
    }
);

function salvarEdicao() {

    const id_andamento =
        document.getElementById(
            "andamentoSelect"
        ).value;

    const descricao =
        document.getElementById(
            "editarDescricao"
        ).value
        .trim();

    const status =
        document.getElementById(
            "editarStatus"
        ).value;

    if (!id_andamento) {

        alert(
            "Selecione uma atualização"
        );

        return;
    }

    fetch("/editar-andamento", {
        method: "POST",
        headers: {
            "Content-Type":
            "application/x-www-form-urlencoded"
        },
        body:
            `id_andamento=${id_andamento}` +
            `&descricao=${encodeURIComponent(descricao)}` +
            `&status=${status}`
    })
    .then(r => r.json())
    .then(data => {

        if (data.ok) {

            alert(
                "Atualização editada com sucesso!"
            );
        }
    });
}