const address = {
  cep: "01001000",
  endereco: "Praça da Sé",
  numero: "100",
  bairro: "Sé",
  cidade: "São Paulo",
  estado: "SP",
  telefoneFixo: "1130000000",
  celular: "11900000000",
};
const company = { cnpj: "11222333000181", ie: "110042490114", dataAbertura: "01/02/2010" };

export const EXAMPLES = {
  "/api/ForDevPublic/person/random": {
    nome: "Maria Exemplo da Silva",
    idade: new Date().getFullYear() - 1990,
    cpf: "52998224725",
    rg: "123456789",
    dataNascimento: "01/01/1990",
    sexo: "Feminino",
    signo: "Capricórnio",
    mae: "Ana Exemplo da Silva",
    pai: "José Exemplo da Silva",
    email: "maria@example.com",
    senha: "Exemplo123",
    ...address,
    altura: "1,65",
    peso: 62,
    tipoSanguineo: "O+",
    corFavorita: "azul",
  },
  "/api/ForDevPublic/company/random": {
    nome: "Empresa Exemplo Ltda",
    ...company,
    site: "www.example.com",
    email: "contato@example.com",
    ...address,
  },
  "/api/ForDevPublic/card/random": {
    numeroCartao: "4111 1111 1111 1111",
    dataValidade: "20/12/2035",
    codigoSeguranca: "123",
  },
  "/api/ForDevPublic/vehicle/random": {
    marca: "Fiat",
    modelo: "Uno Mille 1.0",
    ano: "2012",
    renavam: "12345678900",
    placaVeiculo: "ABC-1234",
    cor: "Prata",
  },
  "/api/ForDevPublic/escola/random": {
    nome: "Escola Exemplo",
    ...company,
    site: "www.example.com",
    email: "escola@example.com",
    ...address,
  },
};
