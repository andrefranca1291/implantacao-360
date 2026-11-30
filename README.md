# Implantação 360° · Demo 0.9

Aplicação em português para levantamento antes do início da implantação do ERP. Cada pergunta indica se trata da operação atual, do funcionamento esperado ou de um ponto do levantamento inicial. Use o comentário para registrar diferenças, exceções e como o cliente pretende executar ou controlar rotinas que ainda não realiza.

A **Visão geral** dá acesso a Escopo, PDV/Vendas, Estoque, Financeiro, Compras, Fiscal e Contábil, Produção e Infraestrutura. Cada item abre seus próprios subgrupos. **Riscos e pendências** fica em **Escopo** e também é a última etapa da navegação sequencial. O exemplo e a opção de limpar o rascunho estão em **Escopo → Identificação, módulos e unidades**.

Detalhes condicionais aparecem conforme as respostas e só entram no relatório quando aplicáveis. Em **PDV/Vendas**, registre a quantidade de PDVs por unidade. Em **Infraestrutura**, mantenha o inventário dos equipamentos efetivamente vistoriados.

Em **Fiscal e contábil**, adicione um registro para cada estabelecimento e selecione seu regime tributário. O regime geral eventualmente informado na Demo 0.6 continua disponível em **Anotações de versões anteriores**.

Em **Infraestrutura e validação técnica**, cadastre um registro por equipamento ou ponto de rede, separando no comentário o que existe do que está previsto. Registre resultados somente quando houve verificação preliminar. A confirmação de cobertura indica se a lista foi conferida com todas as unidades no escopo.

Em **Outra opção**, o detalhe escrito é opcional. Na área **Controle de acesso no caixa**, registre apenas como funcionam os perfis e as aprovações. Nunca informe senhas ou PINs.

Ao abrir um rascunho anterior no mesmo endereço, navegador e perfil, **Vendas** passa a aparecer como **PDV/Vendas**. As opções de módulos retiradas e as anotações antigas já preenchidas aparecem em **Anotações de versões anteriores**.

## Relatório narrativo

O relatório exibe e imprime somente o texto final. Na publicação estática, em **Relatório**, abra **Redigir em uma ferramenta de IA e importar o texto**, copie o material, use uma ferramenta de IA e salve o resultado no campo **Texto do relatório**. O texto é salvo no navegador. Se alterar o levantamento, gere um novo relatório.

## Executar localmente

Na raiz do projeto, execute `python -m http.server 8000 --bind 127.0.0.1 --directory public` e abra `http://127.0.0.1:8000`. É possível também abrir `public/index.html` diretamente, mas a persistência de rascunho em arquivos locais varia entre navegadores.

Para testar a geração integrada, configure `OPENAI_API_KEY` e `REPORT_ACCESS_CODE` no ambiente do processo, execute `node server.cjs` com Node.js 22 ou superior e abra `http://localhost:10000`. A chave nunca deve ser colocada em arquivo público ou no GitHub.

## Publicar no Render

1. No [painel do Render](https://dashboard.render.com/), escolha **New → Static Site**.
2. Conecte sua conta GitHub e selecione `andrefranca1291/implantacao-360`. Se estiver usando o ZIP, extraia-o na raiz do seu checkout, adicione o README e a pasta `public` e envie o commit para o GitHub primeiro.
3. Em **Name**, use `implantacao-360` se estiver disponível. O site existente usa a branch `demo-0.2`, que recebe as atualizações sem trocar o endereço. Em um novo site, selecione a branch que contém os arquivos e deixe **Root Directory** vazio.
4. Em **Build Command**, use `echo "Arquivos estaticos prontos"`. Em **Publish Directory**, use `public`. A demo dispensa variáveis de ambiente e dependências.
5. Clique em **Deploy Static Site**. Depois que a publicação estiver ativa, abra a URL `onrender.com` exibida no serviço.

### Ativar a geração integrada de IA

1. No Render, crie um **Web Service** a partir do mesmo repositório e da branch `demo-0.2`. Escolha **Node**, deixe **Root Directory** vazio e configure **Build Command** como `node --check server.cjs` e **Start Command** como `node server.cjs`. Use Node.js 22 ou superior.
2. Para a modalidade sem cobrança, crie uma chave de um projeto no nível **Free Tier**, com faturamento desativado, no [Google AI Studio](https://aistudio.google.com/api-keys). Em **Environment**, salve a chave como `GEMINI_API_KEY`. A aplicação usa Gemini 3.1 Flash-Lite. Use somente dados fictícios, pois o Google pode usar o conteúdo enviado no nível gratuito para melhorar seus produtos. A cota é definida pelo Google.
3. Configure também `REPORT_ACCESS_CODE` com um código longo e exclusivo, a ser compartilhado com quem pode gerar relatórios. A alternativa OpenAI usa `OPENAI_API_KEY` e `OPENAI_MODEL` opcional, com faturamento separado. Se ambas as chaves estiverem configuradas, a aplicação usa Gemini sem recorrer à OpenAI em caso de falha.
4. Em **Health Check Path**, use `/healthz`. Publique o serviço e abra o endereço que o Render informar. Na área **Relatório**, informe o código definido em `REPORT_ACCESS_CODE` e clique em **Gerar relatório com IA**.

O Web Service serve o formulário e a geração no mesmo endereço. Se o endereço for diferente do site estático, os rascunhos armazenados no endereço anterior continuam acessíveis por lá. Use a opção de copiar o material e importar o texto para trabalhar com esses rascunhos. A API recebe apenas os dados aplicáveis e comentários quando o usuário solicita a geração.

## Limites da demonstração

- Use apenas dados fictícios. O exemplo incluído é inventado e parcialmente preenchido para permitir testar o restante do formulário.
- Cada origem, navegador e perfil mantém seu próprio rascunho. Limpar os dados do navegador pode apagar as respostas. A demo mantém um rascunho por navegador e pressupõe edição em uma aba por vez.
- A avaliação da ferramenta fica no rascunho, separada do relatório da operação.
- O código controla o uso da geração por IA. Cadastro de usuários, armazenamento centralizado, sincronização e integrações com o ERP ficam fora da demonstração.
