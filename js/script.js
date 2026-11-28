const formulario = document.getElementById('formulario');

// 4.1 Funções para mostrar e limpar a mensagem de erro
function mostrarErro(input, mensagem) {
  const erro = document.getElementById(`erro-${input.id}`);
  input.closest('.campo, .campo-termos').classList.add('erro');
  input.setAttribute('aria-invalid', 'true');
  erro.textContent = mensagem;
}

function limparErro(input) {
  const erro = document.getElementById(`erro-${input.id}`);
  input.closest('.campo, .campo-termos').classList.remove('erro');
  input.removeAttribute('aria-invalid');
  erro.textContent = '';
}

function apenasNumeros(valor) {
  return valor.replace(/\D/g, '');
}

// 4.2 Validação do Telefone 
function validarTelefone(valor) {
  const numeros = apenasNumeros(valor);
  const temLetras = /[a-zA-Z]/.test(valor);
  return !temLetras && (numeros.length === 10 || numeros.length === 11);
}

// 4.3 Validação do E-mail 
function validarEmail(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}

// 4.4 Validação do CPF 
function calcularDigito(numeros, pesoInicial) {
  let soma = 0;
  for (let i = 0; i < pesoInicial - 1; i++) {
    soma += Number(numeros[i]) * (pesoInicial - i);
  }
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

function validarCPF(valor) {
  const cpf = apenasNumeros(valor);

  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false; // 000.000.000-00, 111.111.111-11...

  const digito1 = calcularDigito(cpf, 10);
  const digito2 = calcularDigito(cpf, 11);
  return digito1 === Number(cpf[9]) && digito2 === Number(cpf[10]);
}

// 4.5 Validação da Data de nascimento
function validarDataNascimento(valor) {
  const partes = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!partes) return false;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);

  const data = new Date(ano, mes - 1, dia);
  const existe =
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia;
  const noFuturo = data > new Date();

  return existe && !noFuturo && ano >= 1900;
}

// Máscaras: formatam o valor enquanto a pessoa digita
function mascaraCPF(valor) {
  return apenasNumeros(valor)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function mascaraTelefone(valor) {
  const numeros = apenasNumeros(valor).slice(0, 11);
  if (numeros.length <= 2) return numeros.replace(/(\d{1,2})/, '($1');
  if (numeros.length <= 6) return numeros.replace(/(\d{2})(\d+)/, '($1) $2');
  if (numeros.length <= 10) return numeros.replace(/(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
  return numeros.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
}

function mascaraData(valor) {
  return apenasNumeros(valor)
    .slice(0, 8)
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2})(\d)/, '$1/$2');
}

// 4.6 Ligar as validações aos eventos: submit, blur, input 
const campos = [
  {
    input: document.getElementById('data-nascimento'),
    validar: validarDataNascimento,
    mascara: mascaraData,
    mensagem: 'Insira uma data de nascimento válida',
  },
  {
    input: document.getElementById('cpf'),
    validar: validarCPF,
    mascara: mascaraCPF,
    mensagem: 'Insira um CPF válido',
  },
  {
    input: document.getElementById('email'),
    validar: validarEmail,
    mensagem: 'Insira um e-mail válido',
  },
  {
    input: document.getElementById('telefone'),
    validar: validarTelefone,
    mascara: mascaraTelefone,
    mensagem: 'Insira um número de telefone válido',
  },
];

function validarCampo(campo) {
  const valido = campo.validar(campo.input.value);
  if (valido) {
    limparErro(campo.input);
  } else {
    mostrarErro(campo.input, campo.mensagem);
  }
  return valido;
}

campos.forEach((campo) => {
  // Ao sair do campo: valida (se a pessoa digitou algo)
  campo.input.addEventListener('blur', () => {
    if (campo.input.value.trim() !== '') validarCampo(campo);
  });

  // Ao digitar: aplica a máscara e tira o erro assim que ficar válido
  campo.input.addEventListener('input', () => {
    if (campo.mascara) campo.input.value = campo.mascara(campo.input.value);

    const temErro = campo.input.closest('.campo').classList.contains('erro');
    if (temErro && campo.validar(campo.input.value)) limparErro(campo.input);
  });
});

// Checkbox de termos (obrigatório)
const termos = document.getElementById('termos');

function validarTermos() {
  if (termos.checked) {
    limparErro(termos);
  } else {
    mostrarErro(termos, 'Você precisa aceitar os Termos e Condições para continuar');
  }
  return termos.checked;
}

// Tira o erro assim que a pessoa marcar
termos.addEventListener('change', () => {
  if (termos.checked) limparErro(termos);
});

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();

  // Valida todos de uma vez (sem parar no primeiro erro)
  const resultados = campos.map(validarCampo);
  const termosAceitos = validarTermos();
  const primeiroInvalido = campos.find((_, i) => !resultados[i]);

  if (primeiroInvalido) {
    primeiroInvalido.input.focus();
    return;
  }

  if (!termosAceitos) {
    termos.focus();
    return;
  }

  modalSucesso.showModal();
});

function limparFormulario() {
  formulario.reset();
  campos.forEach((campo) => limparErro(campo.input));
  limparErro(termos);
}

document.getElementById('btn-cancelar').addEventListener('click', limparFormulario);

// Modal de sucesso
const modalSucesso = document.getElementById('modal-sucesso');

document.getElementById('btn-fechar-modal').addEventListener('click', () => {
  modalSucesso.close();
});

// Fechar clicando fora da caixa (no fundo escuro)
modalSucesso.addEventListener('click', (evento) => {
  const caixa = modalSucesso.getBoundingClientRect();
  const clicouFora =
    evento.clientX < caixa.left ||
    evento.clientX > caixa.right ||
    evento.clientY < caixa.top ||
    evento.clientY > caixa.bottom;

  if (clicouFora) modalSucesso.close();
});

// Ao fechar (botão, clique fora ou Esc), limpa o formulário
modalSucesso.addEventListener('close', limparFormulario);
