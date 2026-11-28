
const formulario = document.getElementById("formularioChat");
const campoMensagem = document.getElementById("campoMensagem");
const areaMensagens = document.getElementById("mensagens");

let etapaReserva = 0;
let modoOrcamento = false;

const dadosReserva = {
    nome: "",
    entrada: "",
    saida: "",
    hospedes: 0,
    categoria: ""
};


// TABELA DE TARIFAS DO HOTEL.

const tarifas = {
    superior: {
        1: 209,
        2: 319,
        3: 439
    },

    terreo: {
        1: 199,
        2: 309,
        3: 429
    },

    externo: {
        1: 179,
        2: 289,
        3: 409,
        4: 499
    }
};


// PADRONIZA O TEXTO.

function normalizar(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}


// CONVERTE DATA DD/MM/AAAA EM TIMESTAMP UTC.

function converterData(texto) {
    const partes = texto.split("/");

    const dia = Number(partes[0]);
    const mes = Number(partes[1]);
    const ano = Number(partes[2]);

    return Date.UTC(ano, mes - 1, dia);
}


// VERIFICA SE A DATA EXISTE E NÃO ESTÁ NO PASSADO.

function validarData(texto) {
    const formato = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const resultado = texto.match(formato);

    if (!resultado) {
        return false;
    }

    const dia = Number(resultado[1]);
    const mes = Number(resultado[2]);
    const ano = Number(resultado[3]);

    if (ano < 2026 || mes < 1 || mes > 12 || dia < 1) {
        return false;
    }

    const data = new Date(Date.UTC(ano, mes - 1, dia));

    const dataExiste =
        data.getUTCFullYear() === ano &&
        data.getUTCMonth() === mes - 1 &&
        data.getUTCDate() === dia;

    if (!dataExiste) {
        return false;
    }

    const hoje = new Date();

    const hojeUTC = Date.UTC(
        hoje.getFullYear(),
        hoje.getMonth(),
        hoje.getDate()
    );

    return data.getTime() >= hojeUTC;
}


// CALCULA A QUANTIDADE DE DIÁRIAS.

function calcularDiarias(entrada, saida) {
    const dataEntrada = converterData(entrada);
    const dataSaida = converterData(saida);

    const milissegundosPorDia = 1000 * 60 * 60 * 24;

    return (dataSaida - dataEntrada) / milissegundosPorDia;
}


// FORMATA VALORES EM REAIS.

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


// IDENTIFICA A CATEGORIA DO APARTAMENTO.

function identificarCategoria(texto) {
    const categoria = normalizar(texto);

    if (
        categoria.includes("superior")
    ) {
        return "superior";
    }

    if (
        categoria.includes("terreo") ||
        categoria.includes("térreo")
    ) {
        return "terreo";
    }

    if (
        categoria.includes("externo")
    ) {
        return "externo";
    }

    return null;
}


// RETORNA O NOME COMPLETO DA CATEGORIA.

function nomeCategoria(categoria) {
    const nomes = {
        superior: "Apartamento Superior",
        terreo: "Apartamento Térreo",
        externo: "Apartamento Externo"
    };

    return nomes[categoria];
}


// ADICIONA MENSAGEM AO CHAT.

function adicionarMensagem(texto, autor) {
    const mensagem = document.createElement("div");
    mensagem.classList.add("mensagem", autor);

    const bolha = document.createElement("div");
    bolha.classList.add("bolha");
    bolha.textContent = texto;

    const identificacao = document.createElement("small");

    identificacao.textContent =
        autor === "bot" ? "Assistente virtual" : "Você";

    mensagem.appendChild(bolha);
    mensagem.appendChild(identificacao);

    areaMensagens.appendChild(mensagem);

    areaMensagens.scrollTop = areaMensagens.scrollHeight;
}


// INICIA UMA SOLICITAÇÃO DE RESERVA.

function iniciarReserva() {
    etapaReserva = 1;
    modoOrcamento = false;

    dadosReserva.nome = "";
    dadosReserva.entrada = "";
    dadosReserva.saida = "";
    dadosReserva.hospedes = 0;
    dadosReserva.categoria = "";

    return "Será um prazer ajudar você com sua hospedagem!\n\n" +
        "Vou organizar algumas informações para sua solicitação.\n\n" +
        "Para começar, qual é o seu nome completo?";
}


// INICIA SOMENTE UM ORÇAMENTO.

function iniciarOrcamento() {
    etapaReserva = 2;
    modoOrcamento = true;

    dadosReserva.nome = "";
    dadosReserva.entrada = "";
    dadosReserva.saida = "";
    dadosReserva.hospedes = 0;
    dadosReserva.categoria = "";

    return "Claro! Posso calcular uma estimativa do valor total da sua hospedagem.\n\n" +
        "Para começar, informe a data prevista para sua entrada.\n\n" +
        "Digite no formato DD/MM/AAAA. Exemplo: 10/12/2026.";
}


// GERA O ORÇAMENTO.

function gerarOrcamento() {
    const diarias = calcularDiarias(
        dadosReserva.entrada,
        dadosReserva.saida
    );

    const tarifaDiaria =
        tarifas[dadosReserva.categoria][dadosReserva.hospedes];

    const valorTotal = tarifaDiaria * diarias;

    const nomeQuarto = nomeCategoria(dadosReserva.categoria);

    let resposta =
        "Confira a estimativa da sua hospedagem no Hotel San Pio:\n\n";

    if (dadosReserva.nome !== "") {
        resposta += "Nome: " + dadosReserva.nome + "\n";
    }

    resposta +=
        "Entrada: " + dadosReserva.entrada + "\n" +
        "Saída: " + dadosReserva.saida + "\n" +
        "Quantidade de diárias: " + diarias + "\n" +
        "Hóspedes: " + dadosReserva.hospedes + "\n" +
        "Acomodação: " + nomeQuarto + "\n\n" +

        "VALORES\n" +
        "Valor da diária: " + formatarMoeda(tarifaDiaria) + "\n" +
        "Quantidade de diárias: " + diarias + "\n" +
        "VALOR TOTAL ESTIMADO: " + formatarMoeda(valorTotal) + "\n\n" +

        "O café da manhã e o estacionamento estão inclusos no valor da diária.\n\n" +

        "Atenção: este é um orçamento demonstrativo, calculado com base nas tarifas informadas. A disponibilidade e a confirmação dos valores devem ser verificadas pela recepção do Hotel San Pio.";

    if (!modoOrcamento) {
        resposta +=
            "\n\nSua solicitação foi preenchida, mas nenhuma reserva real foi efetuada.";
    }

    etapaReserva = 0;
    modoOrcamento = false;

    return resposta;
}


// FLUXO DE RESERVA E ORÇAMENTO.

function processarEtapasReserva(texto) {

    // ETAPA 1: NOME.

    if (etapaReserva === 1) {

        if (texto.trim().length < 3) {
            return "Por favor, informe seu nome completo para continuarmos.";
        }

        dadosReserva.nome = texto.trim();
        etapaReserva = 2;

        return "Prazer em conhecer você, " + dadosReserva.nome +
            "!\n\nAgora informe a data prevista para sua entrada.\n\n" +
            "Digite no formato DD/MM/AAAA. Exemplo: 10/12/2026.";
    }


    // ETAPA 2: DATA DE ENTRADA.

    if (etapaReserva === 2) {

        if (!validarData(texto)) {
            return "A data informada não parece válida ou está no passado.\n\n" +
                "Confira o dia, o mês e o ano.\n\n" +
                "Utilize o formato DD/MM/AAAA. Exemplo: 10/12/2026.";
        }

        dadosReserva.entrada = texto;
        etapaReserva = 3;

        return "Perfeito! Agora informe a data prevista para sua saída, também no formato DD/MM/AAAA.";
    }


    // ETAPA 3: DATA DE SAÍDA.

    if (etapaReserva === 3) {

        if (!validarData(texto)) {
            return "A data de saída informada não é válida ou está no passado.\n\n" +
                "Utilize o formato DD/MM/AAAA. Exemplo: 15/12/2026.";
        }

        const entrada = converterData(dadosReserva.entrada);
        const saida = converterData(texto);

        if (saida <= entrada) {
            return "A data de saída precisa ser posterior à data de entrada.\n\n" +
                "Por favor, informe uma nova data de saída.";
        }

        dadosReserva.saida = texto;
        etapaReserva = 4;

        return "Certo! Quantas pessoas ficarão hospedadas?";
    }


    // ETAPA 4: QUANTIDADE DE HÓSPEDES.

    if (etapaReserva === 4) {

        const quantidade = Number(texto);

        if (
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            quantidade > 4
        ) {
            return "Por favor, informe uma quantidade entre 1 e 4 hóspedes.\n\n" +
                "Exemplo: 2.";
        }

        dadosReserva.hospedes = quantidade;
        etapaReserva = 5;

        return "Perfeito! Agora escolha a categoria do apartamento:\n\n" +
            "1 - Superior\n" +
            "2 - Térreo\n" +
            "3 - Externo\n\n" +
            "Digite o nome da categoria desejada.";
    }


    // ETAPA 5: CATEGORIA DO APARTAMENTO.

    if (etapaReserva === 5) {

        const categoria = identificarCategoria(texto);

        if (!categoria) {
            return "Não consegui identificar a categoria escolhida.\n\n" +
                "Por favor, escolha uma das opções:\n" +
                "• Superior\n" +
                "• Térreo\n" +
                "• Externo";
        }

        dadosReserva.categoria = categoria;

        const tarifa =
            tarifas[categoria][dadosReserva.hospedes];

        if (!tarifa) {
            return "A tabela de tarifas do protótipo não possui um valor cadastrado para " +
                dadosReserva.hospedes + " hóspedes no " +
                nomeCategoria(categoria) + ".\n\n" +
                "Para essa quantidade de hóspedes, o Apartamento Externo possui tarifa cadastrada.\n\n" +
                "Se desejar, informe outra categoria.";
        }

        return gerarOrcamento();
    }

    return null;
}


// RESPONDE ÀS PERGUNTAS DO HÓSPEDE.

function responder(texto) {

    const mensagem = normalizar(texto);


    // CONTINUA O FLUXO DE RESERVA OU ORÇAMENTO.

    if (etapaReserva !== 0) {
        return processarEtapasReserva(texto);
    }


    // SOLICITAÇÃO DE ORÇAMENTO.

    if (
        mensagem.includes("orcamento") ||
        mensagem.includes("valor total") ||
        mensagem.includes("total da hospedagem") ||
        mensagem.includes("quanto vou pagar") ||
        mensagem.includes("quanto fica") ||
        mensagem.includes("calcular hospedagem") ||
        mensagem.includes("calcular o valor") ||
        mensagem.includes("simular valor")
    ) {
        return iniciarOrcamento();
    }


    // CAFÉ DA MANHÃ E ESTACIONAMENTO JUNTOS.

    const perguntouCafe =
        mensagem.includes("cafe");

    const perguntouEstacionamento =
        mensagem.includes("estacionamento") ||
        mensagem.includes("estacionar") ||
        mensagem.includes("vaga") ||
        mensagem.includes("vagas");

    if (perguntouCafe && perguntouEstacionamento) {

        return "Sim! O Hotel San Pio oferece café da manhã e estacionamento, ambos inclusos no valor da diária.\n\n" +
            "CAFÉ DA MANHÃ\n" +
            "Nosso café da manhã é servido diariamente das 6h30 às 9h30.\n\n" +
            "ESTACIONAMENTO\n" +
            "Contamos com opções de estacionamento coberto e descoberto, também inclusas na diária.\n\n" +
            "Esperamos receber você em breve!";
    }


    // ESTACIONAMENTO.

    if (perguntouEstacionamento) {

        return "Sim! O Hotel San Pio oferece estacionamento incluso no valor da diária.\n\n" +
            "Temos opções de vagas cobertas e descobertas para maior comodidade durante sua hospedagem.";
    }


    // CAFÉ DA MANHÃ.

    if (perguntouCafe) {

        return "Sim! O café da manhã está incluso no valor da diária e é servido diariamente das 6h30 às 9h30.\n\n" +
            "Será um prazer receber você para começar o dia!";
    }


    // ANIMAIS DE ESTIMAÇÃO.

    if (
        mensagem.includes("animal") ||
        mensagem.includes("animais") ||
        mensagem.includes("pet") ||
        mensagem.includes("cachorro") ||
        mensagem.includes("gato") ||
        mensagem.includes("estimacao")
    ) {

        return "Sim! O Hotel San Pio aceita animais de estimação, e a hospedagem deles é gratuita.\n\n" +
            "Seu pet também é bem-vindo por aqui!";
    }


    // HORÁRIO DA RECEPÇÃO.

    if (
        mensagem.includes("recepcao") ||
        mensagem.includes("atendimento") ||
        mensagem.includes("funciona 24") ||
        mensagem.includes("aberto 24") ||
        mensagem.includes("horario de funcionamento") ||
        mensagem.includes("horario de atendimento")
    ) {

        return "Nossa recepção funciona 24 horas por dia, todos os dias.\n\n" +
            "Assim, você pode contar com nossa equipe a qualquer momento!";
    }


    // DIFERENÇAS ENTRE AS CATEGORIAS.

    if (
        mensagem.includes("diferenca") ||
        mensagem.includes("comparar") ||
        mensagem.includes("qual a melhor") ||
        mensagem.includes("qual e melhor") ||
        (mensagem.includes("superior") && mensagem.includes("terreo")) ||
        (mensagem.includes("externo") && mensagem.includes("terreo"))
    ) {

        return "O Hotel San Pio possui três categorias de apartamentos: Superior, Térreo e Externo.\n\n" +
            "Todos oferecem TV a cabo, frigobar, ar-condicionado, cofre, Wi-Fi livre e cama de casal.\n\n" +
            "Veja as principais diferenças:\n\n" +
            "APARTAMENTO SUPERIOR\n" +
            "• Localizado no segundo piso.\n" +
            "• Possui vista para o lago.\n" +
            "• Os quartos são maiores.\n" +
            "• Chuveiro a gás.\n\n" +
            "APARTAMENTO TÉRREO\n" +
            "• Fica mais próximo da recepção.\n" +
            "• A maioria dos apartamentos possui chuveiro elétrico.\n\n" +
            "APARTAMENTO EXTERNO\n" +
            "• Fica na parte externa do hotel, em frente ao estacionamento.\n" +
            "• É mais afastado da recepção e da sala do café da manhã.\n" +
            "• Possui chuveiro elétrico.\n\n" +
            "A escolha depende da localização e das características que você prefere para sua hospedagem!";
    }


    // TARIFAS DE HOSPEDAGEM.

    if (
        mensagem.includes("preco") ||
        mensagem.includes("precos") ||
        mensagem.includes("valor da diaria") ||
        mensagem.includes("valores das diarias") ||
        mensagem.includes("valores das diarias") ||
        mensagem.includes("tarifa") ||
        mensagem.includes("tabela de valores") ||
        mensagem.includes("quanto custa a diaria")
    ) {

        return "Confira nossas tarifas de hospedagem:\n\n" +
            "APARTAMENTO SUPERIOR\n" +
            "• Individual: R$ 209,00\n" +
            "• Duplo: R$ 319,00\n" +
            "• Triplo: R$ 439,00\n\n" +
            "APARTAMENTO TÉRREO\n" +
            "• Individual: R$ 199,00\n" +
            "• Duplo: R$ 309,00\n" +
            "• Triplo: R$ 429,00\n\n" +
            "APARTAMENTO EXTERNO\n" +
            "• Individual: R$ 179,00\n" +
            "• Duplo: R$ 289,00\n" +
            "• Triplo: R$ 409,00\n" +
            "• Quádruplo: R$ 499,00\n\n" +
            "Esses são os valores informados para o protótipo. Para confirmar a tarifa e a disponibilidade no período desejado, consulte nossa recepção.\n\n" +
            "Se quiser, também posso calcular o valor total da sua hospedagem!";
    }


    // ACOMODAÇÕES E TIPOS DE QUARTOS.

    if (
        mensagem.includes("acomodacao") ||
        mensagem.includes("acomodacoes") ||
        mensagem.includes("tipo de quarto") ||
        mensagem.includes("tipos de quarto") ||
        mensagem.includes("tipos de apartamento") ||
        mensagem.includes("apartamentos") ||
        mensagem.includes("quartos") ||
        mensagem.includes("quarto")
    ) {

        return "O Hotel San Pio oferece três categorias de acomodação:\n\n" +
            "• Apartamento Superior: localizado no segundo piso, com vista para o lago, quartos maiores e chuveiro a gás.\n\n" +
            "• Apartamento Térreo: localizado próximo à recepção. A maioria possui chuveiro elétrico.\n\n" +
            "• Apartamento Externo: localizado em frente ao estacionamento, mais afastado da recepção e da sala do café da manhã, com chuveiro elétrico.\n\n" +
            "Todas as categorias contam com TV a cabo, frigobar, ar-condicionado, cofre, Wi-Fi livre e cama de casal.\n\n" +
            "Se desejar, também posso informar os valores de cada categoria!";
    }


    // CHECK-IN.

    if (
        mensagem.includes("check-in") ||
        mensagem.includes("check in") ||
        mensagem.includes("entrada no hotel")
    ) {

        return "O check-in é o procedimento de entrada no hotel.\n\n" +
            "Na chegada, nossa equipe da recepção confirma os dados da reserva, realiza os procedimentos necessários de cadastro e fornece as orientações para sua hospedagem.\n\n" +
            "Nossa recepção funciona 24 horas por dia!";
    }


    // CHECK-OUT.

    if (
        mensagem.includes("check-out") ||
        mensagem.includes("check out") ||
        mensagem.includes("saida do hotel")
    ) {

        return "O check-out é o procedimento de encerramento da hospedagem.\n\n" +
            "Nesse momento, a recepção realiza a conferência dos valores e de eventuais consumos, orientando você sobre a finalização da estadia.";
    }


    // SOLICITAR ATENDIMENTO HUMANO.

    if (
        mensagem.includes("atendente") ||
        mensagem.includes("falar com alguem") ||
        mensagem.includes("falar com uma pessoa") ||
        mensagem.includes("recepcionista") ||
        mensagem.includes("atendimento humano")
    ) {

        return "Claro! Nossa equipe da recepção está disponível 24 horas por dia.\n\n" +
            "Você pode entrar em contato diretamente com o hotel para receber atendimento. Neste protótipo, o encaminhamento não é realizado automaticamente.";
    }


    // SAUDAÇÕES.

    if (
        mensagem === "oi" ||
        mensagem === "ola" ||
        mensagem.includes("bom dia") ||
        mensagem.includes("boa tarde") ||
        mensagem.includes("boa noite")
    ) {

        return "Olá! Seja muito bem-vindo ao Hotel San Pio!\n\n" +
            "Estou aqui para ajudar com informações sobre nossas acomodações, tarifas, café da manhã, aceitação de animais de estimação e reservas.\n\n" +
            "Como posso ajudar você hoje?";
    }


    // RESERVAS.

    if (
        mensagem.includes("reserva") ||
        mensagem.includes("reservar") ||
        mensagem.includes("hospedagem")
    ) {

        return iniciarReserva();
    }


    // RESPOSTA PADRÃO.

    return "Será um prazer ajudar você!\n\n" +
        "Posso fornecer informações sobre:\n\n" +
        "• Tipos de acomodações e suas diferenças\n" +
        "• Valores das diárias\n" +
        "• Cálculo do valor total da hospedagem\n" +
        "• Horário do café da manhã\n" +
        "• Estacionamento\n" +
        "• Hospedagem de animais de estimação\n" +
        "• Horário de funcionamento da recepção\n" +
        "• Procedimentos de check-in e check-out\n" +
        "• Solicitações de reserva\n\n" +
        "Sobre qual desses assuntos você gostaria de saber?";
}


// ENVIA MENSAGEM.

function enviarMensagem(texto) {

    const mensagem = texto.trim();

    if (mensagem === "") {
        return;
    }

    adicionarMensagem(mensagem, "usuario");

    campoMensagem.value = "";

    const resposta = responder(mensagem);

    if (resposta) {
        setTimeout(function () {
            adicionarMensagem(resposta, "bot");
        }, 350);
    }
}


// EVENTO DO FORMULÁRIO.

formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    enviarMensagem(campoMensagem.value);
});


// BOTÕES DE SUGESTÃO.

function enviarSugestao(texto) {
    enviarMensagem(texto);
}
