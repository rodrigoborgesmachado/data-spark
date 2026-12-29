export const SITE_URL = "https://data-spark.sunsalesystem.com.br";
export const SITE_NAME = "Data Spark";

export const NOT_FOUND = {
  title: "Página não encontrada",
  description: "O endereço acessado não existe no Data Spark. Escolha uma ferramenta no menu ou volte ao início.",
  noindex: true,
};

const FAQ_GROUPS = [
  ["Uso das ferramentas", [
    ["Preciso criar conta para usar o Data Spark?", "Não. Todas as ferramentas abrem e funcionam sem conta. A conta só é necessária para contratar o Premium."],
    ["Os dados gerados são reais?", "Não. CPF, CNPJ, cartões e demais dados são fictícios, com formato válido, e servem apenas para testar sistemas. Usá-los em cadastros reais pode ser crime."],
    ["Meus arquivos são enviados para algum servidor?", "Não. Imagens, vídeos, arquivos Markdown, planilhas do Mobills e faturas do cartão são processados no seu navegador e não saem do seu dispositivo. Só a análise com IA dos gastos, que é opcional, envia totais e alguns gastos, depois da sua autorização."],
    ["De onde vêm as consultas?", "De fontes públicas: Receita Federal (CNPJ), ViaCEP, BrasilAPI, IBGE, tabela FIPE e a API de comunicações processuais do CNJ. Para fins oficiais, confira na fonte original."],
    ["Uma consulta não funcionou. O que fazer?", "Os serviços públicos às vezes ficam fora do ar. Tente de novo em alguns minutos e, se continuar, fale com a gente pela página de Contato."],
  ]],
  ["Plano gratuito e Premium", [
    ["O que o plano gratuito tem de limite?", "Geradores, consultas de CNPJ e CNJ, compressores e conversores têm um limite diário. As demais ferramentas não têm limite. A lista completa está na página de Planos."],
    ["Quanto custa o Premium?", "R$ 10 por ano, em pagamento único, com 365 dias de acesso a todas as ferramentas sem limite e aos recursos exclusivos."],
    ["O Premium renova sozinho?", "Não. Não há cobrança recorrente. Ao fim dos 365 dias a conta volta ao plano gratuito, e você contrata de novo se quiser."],
    ["Quais as formas de pagamento?", "Pix, cartão de crédito ou boleto, processados pelo Asaas. O Premium é liberado assim que o pagamento é confirmado."],
    ["Posso pedir reembolso?", "Sim. Em até 7 dias após o pagamento você pode desistir e receber o valor integral, pelo mesmo meio de pagamento. Basta enviar um e-mail pela página de Contato a partir do e-mail da conta."],
    ["Uso a mesma conta de outros sites da SunSale?", "Sim. O login é feito pela conta SunSale, compartilhada com outros projetos da SunSale System, mas o Premium do Data Spark vale apenas para o Data Spark."],
  ]],
];

export const SEO = {
  "/": {
    title: "Data Spark: consultas, geradores de dados e ferramentas online grátis",
    description: "Consulte CNPJ, CEP, FIPE e feriados, gere pessoas, empresas e cartões fictícios para testes e use utilidades como JSON, QR Code, senhas e compressor de imagens.",
    intro: [
      "O Data Spark reúne em um só lugar ferramentas que normalmente exigiriam vários sites: consultas a bases públicas brasileiras, geradores de dados fictícios para testes e utilidades para o dia a dia.",
      "Tudo funciona direto no navegador, sem instalar nada. Arquivos de imagem e vídeo são processados no seu dispositivo e não são enviados a servidores.",
    ],
    faq: [
      ["O Data Spark é gratuito?", "Sim. Todas as ferramentas podem ser usadas gratuitamente, sem criar conta."],
      ["Os dados gerados são reais?", "Não. Os geradores criam dados fictícios, com formato válido, para testes de sistemas e formulários. Não use esses dados para identificar pessoas ou empresas reais."],
      ["De onde vêm as consultas?", "As consultas usam fontes públicas, como Receita Federal (CNPJ), ViaCEP, BrasilAPI, IBGE, tabela FIPE e a API de comunicações processuais do CNJ."],
    ],
  },
  "/fipe": {
    title: "Tabela FIPE: consultar preço de carro por marca, modelo e ano",
    description: "Consulte o valor da tabela FIPE de carros por marca, modelo, ano e combustível, com código FIPE e mês de referência.",
    intro: [
      "Escolha a marca, o modelo e o ano/combustível para ver o preço médio do veículo na tabela FIPE, o código FIPE e o mês de referência da pesquisa.",
      "A tabela FIPE é a referência usada em negociações de compra e venda, cálculo de seguro e IPVA.",
    ],
    faq: [
      ["O valor da FIPE é o preço de venda?", "Não exatamente. É o preço médio anunciado no mercado nacional, usado como referência. O valor real depende do estado de conservação, quilometragem e região."],
      ["Com que frequência a tabela é atualizada?", "A FIPE publica os valores mensalmente. A consulta mostra o mês de referência do preço exibido."],
    ],
  },
  "/ipva": {
    title: "IPVA 2027: calcular o valor por estado com a tabela FIPE",
    description: "Estime o IPVA 2027 de carros, motos e caminhões nos 27 estados a partir do valor FIPE, com alíquota, desconto à vista, parcelas e isenções.",
    intro: [
      "Escolha o estado, o tipo de veículo e o modelo para estimar o IPVA 2027. O cálculo usa o valor FIPE atual e as regras de cada estado: alíquota por tipo de veículo, combustível e potência, isenção por idade, desconto à vista e número de parcelas.",
      "Os estados que ainda não publicaram as regras de 2027 usam as de 2026, e o resultado indica qual regra foi aplicada, com o link da Secretaria da Fazenda.",
    ],
    faq: [
      ["Como o IPVA é calculado?", "O IPVA é o valor venal do veículo multiplicado pela alíquota do estado. A maioria dos estados usa a tabela FIPE como referência para o valor venal."],
      ["O valor estimado é o valor oficial?", "Não. Cada estado publica sua própria tabela de valor venal para 2027, que pode diferir do valor FIPE atual. Confira o valor oficial na Secretaria da Fazenda antes de pagar."],
      ["Carro antigo paga IPVA?", "Depende do estado. A maioria isenta veículos com 15 ou 20 anos de fabricação, e alguns só a partir de 30 anos. A ferramenta aplica a isenção pela idade do ano-modelo."],
      ["Carro elétrico paga IPVA?", "Vários estados isentam elétricos, às vezes com limite de valor ou exigência de compra no estado. Outros cobram a alíquota normal ou uma reduzida."],
    ],
  },
  "/verify-company": {
    title: "Consultar CNPJ: dados da empresa grátis",
    description: "Consulte um CNPJ e veja razão social, nome fantasia, situação cadastral, abertura, atividades, capital social, endereço e contatos da empresa.",
    intro: [
      "Informe o CNPJ, com ou sem pontuação, para ver os dados públicos da empresa na Receita Federal: razão social, nome fantasia, situação cadastral, data de abertura, atividades principal e secundárias, capital social, endereço, telefone e e-mail.",
      "O retorno completo também fica disponível em JSON para copiar.",
    ],
    faq: [
      ["A consulta de CNPJ é oficial?", "Os dados vêm de bases públicas da Receita Federal. Para documentos com valor legal, emita o comprovante no site da Receita."],
      ["A consulta aceita CNPJ com letras?", "Sim. Desde julho de 2026 a Receita Federal emite CNPJ alfanumérico para novas inscrições. Digite as letras e os números, com ou sem pontuação. Os CNPJs só com números continuam válidos."],
      ["Posso consultar CNPJ de MEI?", "Sim. MEI também tem CNPJ e aparece na consulta com os dados públicos disponíveis."],
    ],
  },
  "/ibge-nomes": {
    title: "Nomes mais comuns do Brasil e histórico por década (IBGE)",
    description: "Veja o ranking dos 20 nomes mais usados no Brasil e pesquise quantas pessoas receberam um nome em cada década, com dados do Censo do IBGE.",
    intro: [
      "A página mostra o ranking nacional dos nomes mais registrados e permite pesquisar um nome para ver a quantidade de nascimentos por período.",
      "Os dados vêm da API de nomes do IBGE, baseada no Censo Demográfico.",
    ],
    faq: [
      ["Qual é o nome mais comum do Brasil?", "Segundo o Censo do IBGE, Maria lidera o ranking nacional, seguida de José. O ranking completo aparece na página."],
      ["Por que meu nome não aparece?", "O IBGE só divulga nomes com uma quantidade mínima de registros por período. Nomes muito raros podem não ter dados."],
    ],
  },
  "/feriados": {
    title: "Feriados nacionais de qualquer ano",
    description: "Consulte a lista de feriados nacionais brasileiros de qualquer ano, com data, dia da semana e nome de cada feriado.",
    intro: [
      "Informe o ano para listar os feriados nacionais do Brasil, incluindo os móveis, como Carnaval, Sexta-feira Santa e Corpus Christi, calculados para aquele ano.",
      "Os dados vêm da BrasilAPI.",
    ],
    faq: [
      ["Os feriados estaduais e municipais aparecem?", "Não. A lista traz apenas os feriados nacionais. Consulte a prefeitura ou o governo do estado para feriados locais."],
      ["Carnaval é feriado nacional?", "O Carnaval é ponto facultativo na esfera federal, mas aparece na lista porque muitas cidades o tratam como feriado."],
    ],
  },
  "/bancos": {
    title: "Lista de bancos do Brasil: código COMPE e ISPB",
    description: "Consulte a lista de bancos brasileiros com código COMPE, ISPB, nome e razão social, ou pesquise um banco pelo código.",
    intro: [
      "Veja todos os bancos e instituições de pagamento com código COMPE (os três dígitos usados em TED e boleto) e ISPB (usado no Pix), ou pesquise um banco pelo código.",
      "Os dados vêm da BrasilAPI, com base na lista do Banco Central.",
    ],
    faq: [
      ["Qual a diferença entre COMPE e ISPB?", "O COMPE é o código de três dígitos usado em transferências e boletos. O ISPB tem oito dígitos e identifica a instituição no Sistema de Pagamentos Brasileiro, inclusive no Pix."],
      ["Toda instituição tem código COMPE?", "Não. Algumas instituições de pagamento têm só o ISPB."],
    ],
  },
  "/cep": {
    title: "Buscar CEP: consultar endereço pelo CEP",
    description: "Consulte um CEP e veja logradouro, bairro, cidade, UF, região, DDD e códigos IBGE e SIAFI do endereço.",
    intro: [
      "Informe os 8 dígitos do CEP para ver o endereço completo: logradouro, bairro, cidade, UF, estado, região, DDD e os códigos IBGE e SIAFI do município.",
      "A consulta usa a base do ViaCEP.",
    ],
    faq: [
      ["Por que o CEP não tem logradouro?", "Cidades pequenas costumam ter um CEP único para todo o município. Nesse caso a consulta retorna só cidade e UF."],
      ["Para que serve o código IBGE do município?", "Ele identifica o município em sistemas fiscais e de cadastro, como a emissão de nota fiscal eletrônica."],
    ],
  },
  "/cnj": {
    title: "Consultar intimações por OAB em todos os tribunais (CNJ)",
    description: "Consulte intimações e comunicações processuais pelo número da OAB, em todos os tribunais ou em um só, com processo, órgão, advogados e texto.",
    intro: [
      "Informe o número e a UF da OAB e o período de disponibilização para listar as comunicações processuais de todos os tribunais, ou escolha um só. O resultado mostra tribunal, órgão, tipo, número do processo, destinatários, advogados e o texto da comunicação.",
      "A consulta usa a API pública de comunicações processuais do CNJ (PJe).",
    ],
    faq: [
      ["Preciso informar a UF da OAB?", "Sim. O mesmo número de inscrição pode existir em estados diferentes, e a UF evita misturar advogados."],
      ["Quais tribunais aparecem na consulta?", "Os que enviam comunicações para a API do CNJ, como tribunais de justiça, regionais federais, do trabalho e eleitorais, além de tribunais superiores."],
      ["A consulta substitui o acompanhamento oficial?", "Não. Ela facilita a conferência, mas os prazos devem ser controlados pelos sistemas oficiais dos tribunais."],
    ],
  },
  "/cpf": {
    title: "Gerador e validador de CPF para testes",
    description: "Gere CPFs com dígitos verificadores corretos para testar sistemas, com ou sem pontuação, e valide um CPF na hora, sem enviar dados.",
    intro: [
      "Gere um ou vários números de CPF, com ou sem pontuação, para testar formulários e sistemas. Também dá para conferir se um CPF é válido e ver o motivo quando não é.",
      "O cálculo é feito no seu navegador, e os números informados não são enviados a servidores.",
    ],
    faq: [
      ["Como saber se um CPF é válido?", "Os dois últimos dígitos são calculados a partir dos nove primeiros. A ferramenta refaz essa conta e compara o resultado."],
      ["CPF válido quer dizer que ele existe?", "Não. A validação confere só o formato e os dígitos. A situação cadastral é consultada no site da Receita Federal."],
      ["Posso usar o CPF gerado em um cadastro real?", "Não. Os números são aleatórios e servem apenas para testes. Usá-los em cadastros reais pode ser crime."],
    ],
  },
  "/cnpj": {
    title: "Gerador e validador de CNPJ, inclusive alfanumérico",
    description: "Gere CNPJs para testes, só com números ou no formato alfanumérico, e valide um CNPJ na hora, com ou sem pontuação, sem enviar dados.",
    intro: [
      "Gere números de CNPJ para testar sistemas nos dois formatos: o tradicional, só com números, e o alfanumérico, que a Receita Federal emite desde julho de 2026.",
      "Também dá para conferir se um CNPJ é válido e ver o motivo quando não é. Tudo acontece no seu navegador.",
    ],
    faq: [
      ["Como é o CNPJ alfanumérico?", "Ele continua com 14 posições. As 12 primeiras podem ter letras e números, e as duas últimas são dígitos verificadores, sempre numéricos."],
      ["Como é calculado o dígito do CNPJ com letras?", "Pelo mesmo módulo 11. Cada caractere vale o seu código ASCII menos 48, então o A vale 17 e os números mantêm o próprio valor."],
      ["Os CNPJs antigos mudaram?", "Não. Os CNPJs só com números continuam válidos, e o novo formato vale para novas inscrições."],
      ["Como ver os dados de uma empresa?", "Use a página Verificar empresa, que consulta os dados públicos pelo CNPJ."],
    ],
  },
  "/person": {
    title: "Gerador de pessoa fictícia: CPF, RG, nome e endereço para testes",
    description: "Gere dados fictícios de pessoa física com CPF válido, RG, nome, data de nascimento, endereço, telefone e e-mail para testar sistemas.",
    intro: [
      "Gere uma pessoa fictícia completa, com CPF e RG válidos no formato, nome, filiação, data de nascimento, endereço, telefone e e-mail. Cada campo pode ser copiado separadamente, ou o JSON inteiro de uma vez.",
      "Os dados servem para preencher formulários, popular bancos de teste e validar regras de cadastro sem expor dados reais.",
    ],
    faq: [
      ["O CPF gerado é de uma pessoa real?", "Não. O CPF é gerado aleatoriamente com dígitos verificadores válidos. Ele passa na validação, mas não pertence a ninguém de propósito."],
      ["Posso usar esses dados em cadastros reais?", "Não. Usar dados falsos em cadastros reais pode ser crime. Use apenas em ambientes de teste."],
    ],
  },
  "/company": {
    title: "Gerador de empresa fictícia: CNPJ válido para testes",
    description: "Gere dados fictícios de empresa com CNPJ válido, inscrição estadual, razão social, endereço e contatos para testar sistemas.",
    intro: [
      "Gere uma empresa fictícia com CNPJ válido no formato, inscrição estadual, razão social, data de abertura, site, endereço, telefone e e-mail.",
      "Copie campo a campo ou o JSON completo para usar em testes de cadastro de clientes e fornecedores.",
    ],
    faq: [
      ["O CNPJ gerado existe na Receita?", "Não. Ele tem dígitos verificadores corretos, mas é gerado aleatoriamente para testes."],
      ["Para que serve um CNPJ de teste?", "Para validar formulários, integrações e regras de negócio sem usar dados de empresas reais."],
    ],
  },
  "/card": {
    title: "Gerador de cartão de crédito para testes",
    description: "Gere números de cartão de crédito fictícios com validade e código de segurança para testar formulários de pagamento.",
    intro: [
      "Gere um cartão fictício com número, validade e código de segurança (CVV), para testar máscaras, validações e fluxos de checkout.",
      "Os cartões não têm saldo nem vínculo com bancos e não funcionam em compras reais.",
    ],
    faq: [
      ["O cartão gerado funciona em compras?", "Não. O número não está ligado a nenhuma conta nem tem saldo."],
      ["Qual cartão usar no sandbox de um gateway?", "Gateways têm cartões de teste próprios. Para a Rede, veja a página Cartões de sandbox."],
    ],
  },
  "/cartoes-sandbox": {
    title: "Cartões de teste do sandbox da Rede e códigos de erro",
    description: "Consulte os cartões de teste do sandbox da Rede por bandeira e veja os valores que simulam cada código de erro na transação.",
    intro: [
      "Filtre os cartões de teste do ambiente sandbox da e.Rede por bandeira e tipo e copie número, validade e CVV.",
      "A página também lista os valores de transação que retornam cada código de erro, para testar o tratamento de recusas na integração.",
    ],
    faq: [
      ["Como simular uma transação recusada?", "Envie a transação com o valor indicado na tabela de erros. O sandbox responde com o código de retorno correspondente."],
      ["Esses cartões funcionam em produção?", "Não. Eles só são aceitos no ambiente de testes da Rede."],
    ],
  },
  "/vehicle": {
    title: "Gerador de veículo fictício: placa e Renavam para testes",
    description: "Gere dados fictícios de veículos com placa, Renavam, marca, modelo, ano e cor para testar sistemas.",
    intro: [
      "Gere um veículo fictício com placa, Renavam, marca, modelo, ano e cor, e copie os campos ou o JSON completo.",
      "Útil para testar sistemas de frota, seguros, estacionamentos e cadastros de veículos.",
    ],
    faq: [
      ["A placa gerada pertence a algum carro?", "Não de propósito. Os dados são aleatórios e servem apenas para testes."],
    ],
  },
  "/school": {
    title: "Gerador de escola fictícia para testes",
    description: "Gere dados fictícios de escolas com nome, CNPJ, endereço e contatos para popular sistemas educacionais de teste.",
    intro: [
      "Gere uma escola fictícia com nome, CNPJ, inscrição estadual, data de abertura, endereço e contatos, e copie os campos ou o JSON completo.",
      "Útil para popular bases de teste de sistemas escolares e de gestão educacional.",
    ],
    faq: [
      ["Os dados correspondem a escolas reais?", "Não. São dados aleatórios para testes."],
    ],
  },
  "/massa-de-teste": {
    title: "Gerador de massa de teste em SQL, CSV, Excel e JSON",
    description: "Monte uma massa de dados fictícios: escolha campos, ordem e nomes das colunas e gere INSERT para SQL Server, PostgreSQL ou MySQL, CSV, Excel ou JSON.",
    intro: [
      "Escolha o tipo de dado (pessoa, empresa, cartão, veículo ou escola), marque os campos, mude a ordem e renomeie as colunas para combinar com a sua tabela.",
      "No formato SQL, a ferramenta monta o INSERT para SQL Server, PostgreSQL ou MySQL, com os textos tratados e as datas no formato AAAA-MM-DD.",
    ],
    faq: [
      ["Os dados da massa de teste são reais?", "Não. São dados fictícios, com CPF e CNPJ válidos só no formato, para uso em ambientes de teste."],
      ["Quantos registros posso gerar?", "Sem conta, você monta a configuração e vê a prévia com 1 registro. Com o Premium, gera até 500 registros por vez e baixa o arquivo."],
      ["O arquivo cria a tabela?", "Não. Ele traz só o INSERT. A tabela precisa existir com as colunas escolhidas."],
    ],
  },
  "/texto": {
    title: "Contador de caracteres e palavras online",
    description: "Conte caracteres com e sem espaços, palavras, linhas, letras, vogais e consoantes de um texto em tempo real.",
    intro: [
      "Cole ou digite um texto para ver na hora a quantidade de caracteres com e sem espaços, palavras, linhas, letras, vogais e consoantes.",
      "Útil para respeitar limites de redação, posts, meta descriptions e campos de formulário.",
    ],
    faq: [
      ["O texto é enviado para algum servidor?", "Não. A contagem acontece no seu navegador."],
      ["Espaços contam como caracteres?", "Depende do limite que você precisa cumprir. Por isso a ferramenta mostra as duas contagens, com e sem espaços."],
    ],
  },
  "/markdown": {
    title: "Visualizar Markdown online e exportar para PDF",
    description: "Abra arquivos .md, veja o Markdown renderizado em HTML e imprima ou salve em PDF direto do navegador.",
    intro: [
      "Carregue um arquivo .md ou .markdown para ver o conteúdo original ao lado da pré-visualização renderizada, com títulos, listas, tabelas e blocos de código.",
      "Use o botão de impressão para gerar um PDF do documento renderizado.",
    ],
    faq: [
      ["Como converter Markdown em PDF?", "Abra o arquivo, clique em imprimir e escolha Salvar como PDF no destino da impressão."],
      ["O arquivo é enviado para algum servidor?", "Não. A leitura e a renderização acontecem no seu navegador."],
    ],
  },
  "/senhas": {
    title: "Gerador de senhas fortes",
    description: "Crie senhas fortes e aleatórias com tamanho, letras maiúsculas, minúsculas, números e símbolos à sua escolha.",
    intro: [
      "Escolha o tamanho e os tipos de caracteres (maiúsculas, minúsculas, números e símbolos) para gerar senhas aleatórias e copiá-las com um clique.",
      "As senhas são geradas no seu navegador e ficam só em uma lista temporária na página.",
    ],
    faq: [
      ["Qual o tamanho ideal de uma senha?", "Pelo menos 12 caracteres, misturando letras, números e símbolos. Quanto maior, mais difícil de quebrar."],
      ["As senhas geradas ficam salvas?", "Não. Elas não são enviadas nem armazenadas; ao sair da página a lista é perdida."],
    ],
  },
  "/guid": {
    title: "Gerador de GUID / UUID v4 online",
    description: "Gere GUIDs (UUID versão 4) aleatórios, um ou vários de uma vez, e copie individualmente ou todos juntos.",
    intro: [
      "Gere identificadores únicos no padrão UUID v4, usados como chave em bancos de dados, APIs e sistemas distribuídos, e copie um ou todos de uma vez.",
      "Os GUIDs são gerados no seu navegador com um gerador aleatório criptográfico.",
    ],
    faq: [
      ["GUID e UUID são a mesma coisa?", "Sim. GUID é o nome usado pela Microsoft para o mesmo padrão de identificador de 128 bits (UUID)."],
      ["Um UUID v4 pode se repetir?", "A chance é tão pequena que, na prática, é considerada nula."],
    ],
  },
  "/json": {
    title: "Formatador e validador de JSON online",
    description: "Formate, indente e valide JSON online e copie o resultado. Mostra o erro de sintaxe quando o JSON é inválido.",
    intro: [
      "Cole um JSON para formatá-lo com indentação legível e copiar o resultado. Se houver erro de sintaxe, a ferramenta avisa.",
      "O processamento acontece no seu navegador, então dados sensíveis não saem do seu computador.",
    ],
    faq: [
      ["Por que meu JSON é inválido?", "Os erros mais comuns são vírgula sobrando no último item, aspas simples em vez de duplas e chaves sem aspas."],
    ],
  },
  "/calculadora-datas": {
    title: "Calculadora de datas: dias entre datas e somar dias",
    description: "Calcule quantos dias existem entre duas datas e some ou subtraia dias de uma data para descobrir prazos e vencimentos.",
    intro: [
      "Descubra quantos dias há entre duas datas ou some e subtraia dias de uma data para calcular prazos, vencimentos e contagens regressivas.",
    ],
    faq: [
      ["A contagem considera dias úteis?", "Não. A calculadora conta dias corridos."],
    ],
  },
  "/conversor-unidades": {
    title: "Conversor de unidades: distância, peso, temperatura e mais",
    description: "Converta unidades de distância, peso, temperatura, velocidade e armazenamento de dados de forma rápida.",
    intro: [
      "Converta entre unidades de distância (km, milhas, pés), peso (kg, libras), temperatura (°C, °F, K), velocidade (km/h, mph, m/s) e armazenamento (KB, MB, GB, TB).",
    ],
    faq: [
      ["Como converter Celsius para Fahrenheit?", "Multiplique por 1,8 e some 32. A ferramenta faz a conta automaticamente."],
    ],
  },
  "/calculos-ciclistas": {
    title: "Calculadora para ciclistas: VAM, velocidade média e dificuldade",
    description: "Calcule VAM, velocidade média, tempo estimado e metros de subida por km do seu pedal, com classificação de dificuldade da rota.",
    intro: [
      "Informe distância, tempo e ganho de elevação para calcular a velocidade média, a VAM (velocidade de ascensão em metros por hora), os metros de subida por km e o tempo estimado da rota.",
      "A ferramenta também classifica a VAM e a dificuldade do percurso por faixas.",
    ],
    faq: [
      ["O que é VAM?", "É a velocidade de subida vertical, em metros por hora. Mede o desempenho em subidas independentemente da inclinação."],
    ],
  },
  "/ferramentas/analisador-mobills": {
    title: "Analisador de relatórios do Mobills: gastos por categoria",
    description: "Importe a planilha exportada do Mobills e veja gastos por categoria, mês e conta em gráficos, com resumo e dicas de economia por IA.",
    intro: [
      "Arraste a planilha exportada do Mobills (.xlsx ou .csv) para ver o resumo das suas finanças: gastos por categoria, evolução mensal, contas e possíveis lançamentos duplicados.",
      "O arquivo é lido no seu navegador e não é enviado a servidores. Se quiser, a análise com IA resume os últimos 3, 6 ou 12 meses, propõe categorias mais claras e sugere onde gastar menos.",
    ],
    faq: [
      ["O que é enviado na análise com IA?", "Só depois da sua autorização: totais por mês e por categoria, possíveis recorrências, lugares em que você mais gasta e os maiores gastos, com a descrição deles. A planilha e o nome das contas não são enviados. Você vê tudo antes de autorizar e pode retirar nomes."],
      ["O que a análise com IA mostra?", "Ela separa os gastos únicos do dia a dia, sugere uma organização melhor das categorias, refaz o período nessa organização e indica onde dá para economizar por mês e por ano. Não cria metas nem orçamento."],
      ["Quais formatos são aceitos?", "Arquivos .xlsx e .csv exportados do Mobills. Arquivos .xls antigos são recusados por segurança."],
    ],
  },
  "/ferramentas/analisador-fatura": {
    title: "Analisar fatura do cartão Nubank: gastos e parcelas futuras",
    description: "Envie o CSV da fatura do Nubank e veja gastos por categoria, parcelas dos próximos meses, cobranças repetidas e a comparação entre faturas.",
    intro: [
      "Envie uma ou várias faturas do Nubank em CSV para ver para onde foi o dinheiro: categorias, estabelecimentos, parcelas que ainda vão vencer e cobranças iguais para conferir.",
      "Com duas ou mais faturas, a ferramenta compara os meses e mostra as assinaturas e o que ficou mais caro. Os arquivos são lidos no seu navegador e não são enviados a servidores. Se quiser, a análise com IA mostra o que puxou os gastos e onde dá para economizar.",
    ],
    faq: [
      ["Como baixar a fatura do Nubank em CSV?", "No app do Nubank, abra a fatura do cartão, escolha o mês e exporte em CSV. Cada arquivo traz um mês, e você pode enviar vários de uma vez."],
      ["Minhas faturas ficam salvas?", "Sim, só no navegador do dispositivo. No mês seguinte, basta enviar a fatura nova. Você pode apagar uma fatura ou todas na própria página."],
      ["Como as categorias são definidas?", "O arquivo do Nubank não traz categorias, então elas são sugeridas pelo nome do estabelecimento. Você pode corrigir, e a correção vale também para as próximas faturas."],
      ["O que é enviado na análise com IA?", "Só depois da sua autorização: totais por fatura e por categoria, possíveis recorrências, lugares em que você mais gasta e os maiores gastos, com a descrição deles. O arquivo da fatura não é enviado. Você vê tudo antes de autorizar e pode retirar nomes."],
      ["Funciona com outros bancos?", "Por enquanto, só com o CSV da fatura do cartão Nubank."],
    ],
  },
  "/qr-code": {
    title: "Gerador de QR Code grátis para links",
    description: "Transforme qualquer link em QR Code e baixe a imagem em PNG para imprimir ou compartilhar.",
    intro: [
      "Digite uma URL para gerar o QR Code na hora e baixar em PNG. Se o endereço não tiver https://, ele é adicionado automaticamente.",
    ],
    faq: [
      ["O QR Code expira?", "Não. O QR Code gerado contém o próprio link, sem redirecionamento, e funciona enquanto o endereço existir."],
    ],
  },
  "/lista-imagem": {
    title: "Transformar lista em imagem para compartilhar",
    description: "Digite uma lista e gere uma imagem fácil de ler no celular, ideal para compartilhar no WhatsApp ou salvar na galeria.",
    intro: [
      "Digite um título e os itens da lista para gerar uma imagem legível no celular, pronta para baixar e compartilhar.",
    ],
    faq: [
      ["Para que serve uma lista em imagem?", "Para consultar a lista sem internet, deixar na galeria ou mandar para alguém em aplicativos de mensagem."],
    ],
  },
  "/lista-compras": {
    title: "Lista de compras online com total do mercado",
    description: "Monte a lista de compras, marque os itens no mercado e acompanhe o total gasto, com histórico das listas finalizadas.",
    intro: [
      "Adicione os itens com quantidade e valor unitário, marque o que já pegou e acompanhe o total previsto durante as compras.",
      "As listas ficam salvas no seu navegador, e as finalizadas formam um histórico para consulta.",
    ],
    faq: [
      ["Minha lista fica salva?", "Sim, no navegador do dispositivo. Exporte um backup se for limpar os dados do navegador ou trocar de aparelho."],
    ],
  },
  "/comparador-precos": {
    title: "Comparador de preço por kg, litro ou unidade",
    description: "Compare produtos de tamanhos diferentes pelo preço por kg, litro ou unidade e descubra qual embalagem vale mais a pena.",
    intro: [
      "Informe o preço e a quantidade de cada embalagem para ver o preço por kg, litro ou unidade e descobrir qual opção é mais barata de verdade.",
    ],
    faq: [
      ["A embalagem maior é sempre mais barata?", "Nem sempre. Comparar o preço por unidade de medida mostra quando a promoção da embalagem menor compensa."],
    ],
  },
  "/compressor-imagens": {
    title: "Comprimir imagem online: reduzir JPG, PNG e WebP",
    description: "Reduza o tamanho de imagens JPEG, PNG e WebP no navegador, ajuste qualidade e resolução e baixe o resultado sem enviar a foto a servidores.",
    intro: [
      "Escolha uma imagem JPEG, PNG ou WebP de até 50 MB, ajuste o nível de compressão, a resolução máxima e o formato de saída e baixe o arquivo menor.",
      "A compressão acontece no seu navegador: a imagem não é enviada nem armazenada em servidores.",
    ],
    faq: [
      ["A imagem perde qualidade?", "Um pouco, dependendo do nível escolhido. Em 90% a diferença costuma ser imperceptível, com boa redução de tamanho."],
      ["Qual formato gera o menor arquivo?", "WebP costuma gerar arquivos menores que JPEG e PNG com qualidade parecida."],
    ],
  },
  "/compressor-videos": {
    title: "Comprimir vídeo online: reduzir o tamanho de MP4 e MOV",
    description: "Reduza o tamanho de vídeos MP4, MOV, WebM e outros no navegador, escolha qualidade e resolução e baixe em MP4.",
    intro: [
      "Escolha um vídeo de até 300 MB, defina a qualidade e a resolução e baixe o resultado em MP4 (H.264 e AAC), mais leve para enviar por mensagem ou e-mail.",
      "A compressão usa o FFmpeg dentro do navegador: o vídeo não é enviado nem armazenado em servidores.",
    ],
    faq: [
      ["Por que a primeira compressão demora mais?", "Na primeira vez o compressor é baixado para o navegador. Nas seguintes ele já está carregado."],
      ["E se o arquivo não diminuir?", "O vídeo pode já estar otimizado. Tente uma qualidade ou resolução menor."],
    ],
  },
  "/imagem-svg": {
    title: "Converter imagem em SVG online (vetorizar PNG e JPG)",
    description: "Converta imagens JPEG, PNG e WebP em SVG vetorizado no navegador, ajustando nível de detalhe e número de cores.",
    intro: [
      "Envie uma imagem JPEG, PNG ou WebP, ajuste o nível de detalhe e a resolução de processamento e baixe o SVG vetorizado.",
      "Funciona melhor com logotipos, ícones e ilustrações de poucas cores. Todo o processamento acontece no seu navegador.",
    ],
    faq: [
      ["Fotos ficam boas em SVG?", "Fotos precisam de muitas cores e geram arquivos grandes. A vetorização rende mais em logotipos e desenhos simples."],
    ],
  },
  "/sobre": {
    title: "Sobre",
    description: "Conheça o Data Spark, a plataforma da SunSale System que reúne consultas públicas, geradores de dados e utilidades online.",
  },
  "/politica-de-privacidade": {
    title: "Política de Privacidade",
    description: "Saiba quais dados o Data Spark trata, o que fica apenas no seu navegador, como funcionam conta e pagamento e quais são seus direitos pela LGPD.",
  },
  "/termos-de-uso": {
    title: "Termos de Uso",
    description: "Termos de uso do Data Spark: plano gratuito e limites, Premium com pagamento único, direito de arrependimento em 7 dias e uso dos dados fictícios.",
  },
  "/planos": {
    title: "Planos: gratuito e Premium por R$ 10 por ano",
    description: "Use as ferramentas do Data Spark de graça ou libere tudo sem limites, com geração em lote e dados na nuvem, por R$ 10 ao ano em pagamento único.",
  },
  "/contato": {
    title: "Contato",
    description: "Fale com a equipe do Data Spark para tirar dúvidas, sugerir ferramentas, relatar problemas ou tratar de pagamento e dados pessoais.",
  },
  "/conta": {
    title: "Minha conta",
    description: "Veja seu plano, a validade do Premium e assine ou renove o Data Spark Premium.",
    noindex: true,
  },
  "/perguntas-frequentes": {
    title: "Perguntas frequentes",
    description: "Dúvidas sobre o Data Spark: dados fictícios, privacidade dos arquivos, limites do plano gratuito, Premium, pagamento e reembolso.",
    groups: FAQ_GROUPS,
    faq: FAQ_GROUPS.flatMap(([, questions]) => questions),
  },
};
