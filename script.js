const formulario = document.querySelector("#formulario");
const campoNome =  document.querySelector("#nome");
const campoData = document.querySelector("#data");
const campoPrioridade = document.querySelector("#prioridade");
const listaTarefas = document.querySelector("#lista-tarefas");
const filtroStatus = document.querySelector("#filtro-status");
const totalTarefas = document.querySelector("#total-tarefas");
const tarefasPendentes = document.querySelector("#tarefas-pendentes");
const tarefasConcluidas = document.querySelector("#tarefas-concluidas");

let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
let idEmEdicao = null;


formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const nomeTarefa = campoNome.value;
    const dataTarefa = campoData.value;
    const prioridadeTarefa = campoPrioridade.value;

    if(idEmEdicao !== null) {
        const tarefaEncontrada = tarefas.find(function(tarefa) {
            return tarefa.id === idEmEdicao;
        })

        tarefaEncontrada.nome = campoNome.value;
        tarefaEncontrada.data = campoData.value;
        tarefaEncontrada.prioridade = campoPrioridade.value;
    } else {
        const novaTarefa = {
            id: Date.now(),
            nome: nomeTarefa,
            data: dataTarefa,
            prioridade: prioridadeTarefa,
            concluida: false
        };

        tarefas.push(novaTarefa);
    }
    localStorage.setItem("tarefas", JSON.stringify(tarefas));

    idEmEdicao = null;

    renderizarTarefas(tarefas);
    formulario.reset();
})

function renderizarTarefas(lista) {
    listaTarefas.innerHTML = "";
    atualizarIndicadores();

    if(lista.length === 0) {
        const mensagem = document.createElement("li");
        mensagem.textContent = "Nenhuma tarefa por aqui! 💜";
        mensagem.classList.add("estado-vazio");

        listaTarefas.appendChild(mensagem);
        return;
    }

    lista.forEach(function(tarefa) {
        const item = document.createElement("li");

        if (tarefa.concluida === true) {
            item.classList.add("concluida");
        }

        const partes = tarefa.data.split("-");
        const dataFormatada = `${partes[2]}/${partes[1]}/${partes[0]}`;

        item.innerHTML =
        `<div class="tarefa-info">
            <h3>${tarefa.nome}</h3>
            <p>Prazo: ${dataFormatada}</p>
            <span class="tarefa-prioridade prioridade-${tarefa.prioridade}">
                ${tarefa.prioridade}
            </span>
        </div>

        <div class="tarefas-acoes">
            <button class="btn-concluir" data-concluir data-id="${tarefa.id}">
                ${tarefa.concluida ? "Concluída" : "Concluir"}
            </button>

            <button class="btn-editar" data-editar data-id="${tarefa.id}">Editar</button>

            <button class="btn-excluir" data-excluir data-id="${tarefa.id}">Excluir</button>
            
        </div>`;
        listaTarefas.appendChild(item);

        const botaoConcluir = item.querySelector("[data-concluir]");
        const botaoExcluir = item.querySelector("[data-excluir]");
        const botaoEditar = item.querySelector("[data-editar]");

        botaoConcluir.addEventListener("click", function() {
            const idTarefa = botaoConcluir.getAttribute("data-id");
            const tarefaSelecionada = tarefas.find(function(tarefa) {
                return tarefa.id === Number(idTarefa);
            }) 

            tarefaSelecionada.concluida = true;
            localStorage.setItem("tarefas", JSON.stringify(tarefas));
            filtrarTarefas();
        });

        botaoExcluir.addEventListener("click", function() {
            tarefas = tarefas.filter(function(tarefa) {
                const idTarefa = botaoExcluir.getAttribute("data-id");
                return tarefa.id !== Number(idTarefa);
                
            });

            localStorage.setItem("tarefas", JSON.stringify(tarefas));
            renderizarTarefas(tarefas);
        });

        botaoEditar.addEventListener("click", function() {
            const idTarefa = botaoEditar.getAttribute("data-id");
            const tarefaSelecionada = tarefas.find(function(tarefa) {
                return tarefa.id === Number(idTarefa);
            }) 

            campoNome.value = tarefaSelecionada.nome;
            campoData.value = tarefaSelecionada.data;
            campoPrioridade.value = tarefaSelecionada.prioridade;

            idEmEdicao = Number(idTarefa);
        })
    });
};

filtroStatus.addEventListener("change", function(){
    filtrarTarefas();
})

function filtrarTarefas() {
    const statusSelecionado = filtroStatus.value;
    const tarefasFiltradas = tarefas.filter(function(tarefa) {
        if(statusSelecionado === "pendentes") {
            return tarefa.concluida === false;
            }  else if (statusSelecionado === "concluidas") {
                return tarefa.concluida === true;
            } else {
                return true;
            }
    });

    renderizarTarefas(tarefasFiltradas);
}

filtrarTarefas();

function atualizarIndicadores() {
    totalTarefas.textContent = tarefas.length;

    tarefasPendentes.textContent = tarefas.filter(function(tarefa) {
        return tarefa.concluida === false;
    }).length;

    tarefasConcluidas.textContent = tarefas.filter(function(tarefa) {
        return tarefa.concluida === true;
    }).length;
}