# Pontos das Férias

App de tarefas, pontos e prémios para o Mateus e a Catarina (16/12/2026 a 03/01/2027).
Funciona no tablet ou no telemóvel, sem internet depois da primeira abertura.

## Pôr no tablet (GitHub Pages)

1. Em github.com, cria um repositório novo. No plano gratuito, o GitHub Pages exige que seja **público**.
2. Em **Add file → Upload files**, arrasta **o que está dentro desta pasta `app`**: `index.html`, `sw.js`, `manifest.webmanifest` e as pastas `css`, `js`, `dados` e `icones`. Não ponhas lá o Word nem o Excel.
3. Em **Settings → Pages**, escolhe a branch `main` e a pasta `/ (root)`. Guarda e espera uns minutos pelo endereço.
4. Abre o endereço no tablet e instala **antes de começar a usar**:
   - **Android (Chrome):** menu ⋮ → *Adicionar ao ecrã principal* / *Instalar*.
   - **iPad ou iPhone (Safari):** Partilhar → *Adicionar ao ecrã principal*.
5. Abre pelo ícone novo, ainda com internet, e cria o PIN dos pais.

O site fica público: não uses apelidos, moradas nem fotografias. Os pontos não são publicados.

## Regras

- As crianças carregam em **Fiz!** e os pontos só contam depois de aprovados no modo pais.
- Cada tarefa conta uma vez por dia por criança. Com `"vezes": 5` (na app, *Vezes por dia*), pode fazer-se até 5 vezes no mesmo dia e fica fora da rotação. Para os dias seguidos e as jogadas conta só como uma.
- **Mesma oportunidade:** em cada dia, os dois podem ganhar o mesmo total de pontos. Se mudares pontos ou datas das tarefas de um, acerta as do outro.
- **Rotação:** uma tarefa feita descansa até as outras da mesma categoria, disponíveis nesse dia, estarem feitas. Se saltarem uma que só aparece em certos dias, têm de a fazer quando voltar. Ficam de fora os TPC, o tema do dia e as tarefas com `"livre": true`.
- **Leitura:** obrigatória todos os dias (`"obrigatoria": true`). Sem ela não contam os dias seguidos nem o dia completo.
- **Dias seguidos:** conta cada dia com pelo menos 3 tarefas aprovadas e a leitura.
- **Dia completo:** pelo menos uma tarefa de cada categoria (Ajudar, Aprender, Brincar, Criar, Mexer).
- **Desafio da semana:** o bónus só entra quando os dois o fizerem e os pais aprovarem.
- Um prémio pedido reserva logo os pontos. Se os pais recusarem, voltam.
- **Boneco:** bonecos, roupas, acessórios e temas abrem com o total de pontos ganhos. Não gastam pontos e custam o mesmo aos dois.
- **Criar um boneco:** aos 30, 90 e 170 pontos abre um lugar para cada um inventar o seu.
- **Jogos educativos:** cada 2 tarefas feitas no dia dão 1 jogada, até 3 por dia (muda em Modo pais → Cópia e PIN). Não dão pontos.
  Mateus: contar, letras, sequências e memória. Catarina: tabuada, problemas, ortografia e memória em inglês.
- **Minutos:** cada tarefa aprovada dá os seus minutos (na leitura, a criança diz quantos minutos leu). Gastam-se em blocos de 5, 10, 15 ou 30: ver TV ou jogar com o boneco. Máximo de 60 por dia para cada um (muda em Modo pais → Cópia e PIN). Não gastam pontos. Parar antes do fim guarda o resto.
- **Plano do dia:** hora a hora, das 10h às 21h. Em cada hora, cada um escolhe uma de até 3 tarefas e o resto da hora é para brincar livre; às 13h, 15h e 18h não há tarefas. Eles veem-no em *Hoje*. Em Modo pais → Plano, os pais mudam cada hora (tipo e tarefas, só nesse dia ou sempre), dizem se estão a trabalhar ou com eles. Enquanto trabalham, evitam-se as tarefas com `"adulto": true`, que precisam de um adulto a participar.
- **Antes das 10h** não se marcam tarefas (`HORA_INICIO` em `js/plano.js`).
- **Relatório do dia:** em Modo pais → Relatório, a Catarina e o Mateus lado a lado, uma linha por atividade e por ordem de hora (a hora em que carregaram em *Fiz!*).
- **Tarefas que existem:** por baixo do relatório, um gráfico com quantas tarefas há na lista em cada categoria, para manter o equilíbrio.
- **Tipos de tarefas:** a seguir, um gráfico compara as tarefas atribuídas e feitas de cada um, por categoria (este dia, até hoje ou férias todas).
- A corrida mostra o avanço de cada um até ao seu próximo prémio, não o total de pontos.

## Mudar tarefas, prémios e dias

Duas formas:

- **Na app:** Modo pais → Tarefas ou Prémios.
- **Nos ficheiros da pasta `dados`**, editados no GitHub. A app atualiza-se na abertura seguinte com internet.
  Entra o que for novo; as tarefas e os prémios que os pais criaram, mudaram ou apagaram na app ficam como estão.

| Ficheiro | O que tem |
|---|---|
| `tarefas.json` | nome, categoria, pontos, minutos, para (`Mateus`, `Catarina`, `Os dois`), ícone. `datas` é opcional: sem ele, a tarefa aparece todos os dias. |
| `premios.json` | nome, custo, para, ícone |
| `dias.json` | dias com e sem TPC, tema fun do dia, desafios da semana e valores dos bónus |

## Vários aparelhos

Em Modo pais → **Cópia e PIN** → **Ligar aparelhos**, cria o código da família num aparelho e escreve-o nos outros.
Os dados ficam no Firebase (projeto `pontos-ferias`, servidor na Bélgica) e só quem tem o código lhes chega. **Nunca ponhas o código no GitHub.**
Sem internet a app funciona na mesma e junta tudo quando a rede voltar: em cada coisa, vale a mudança mais recente.
Cada aparelho tem o seu PIN.

## Cópia de segurança

Em Modo pais → **Cópia e PIN**, exporta de vez em quando. Para mudar de tablet, importa lá esse ficheiro.

O PIN só trava as crianças, não é segurança a sério. Se o esqueceres, tens de apagar os dados da app
no browser e importar a última cópia.

## Ver no computador

Na pasta `app`, com Python instalado, corre `python -m http.server 8123` e abre `http://localhost:8123`.
Também podes abrir o `index.html` com duplo clique: a app pede os 3 ficheiros da pasta `dados`. Assim não é possível instalá-la.

## Agenda, rotina e jogos novos (17/12)

- **Rotina na agenda deles** (separador Hoje): manhã (8h), almoço (13h), arrumar (18h), jantar (19h), momento em família (20h) e deitar (21h).
  As tarefas de rotina têm o campo `"rotina"` em `tarefas.json` e podem marcar-se antes das 10h. Lavar os dentes tem relógio de 2 minutos (`"cronometro": 2`).
- **Surpresa**: acabar a rotina da manhã, do almoço ou do jantar dá 1 jogada extra e 1 guloseima para o animal.
- **Momento em família**: uma atividade de 15 a 20 minutos por dia, no campo `"familia"` de `dias.json`.
- **Jogos** (separador Jogos): Descobre as diferenças e Encontra os objetos, com 30 níveis que abrem a cada 8 tarefas feitas.
  O Mateus aprende cores, formas, números e letras; a Catarina países, capitais, continentes, tabuada e inglês.
- **O meu animal** (separador Tempo): gasta minutos ganhos; para cuidar dele responde a perguntas.
