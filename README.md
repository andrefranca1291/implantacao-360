# Implantação 360° · Demo 0.7

Aplicação estática em português para levantamento de requisitos e gestão de implantação ERP. O formulário mostra uma área por vez e termina em **Riscos e pendências**.

Detalhes condicionais aparecem conforme as respostas e só entram no relatório e no progresso quando aplicáveis. Em **Infraestrutura e validação técnica**, registre a quantidade de PDVs por unidade e mantenha um inventário separado dos equipamentos efetivamente vistoriados.

Em **Fiscal e contábil**, adicione um registro para cada estabelecimento e selecione seu regime tributário. O regime geral eventualmente informado na Demo 0.6 continua disponível em **Anotações de versões anteriores**.

Em **Infraestrutura e validação técnica**, cadastre um registro por equipamento ou ponto de rede em cada unidade fictícia. Selecione o tipo para abrir o checklist e registre os resultados dos testes manuais. O painel resume os registros por situação, e o relatório inclui a lista e os resultados. A confirmação de cobertura indica se a lista foi conferida com todas as unidades no escopo.

Em **Outra opção**, o detalhe escrito é opcional. Na área **Controle de acesso no caixa**, registre apenas como funcionam os perfis e as aprovações. Nunca informe senhas ou PINs.

Ao abrir um rascunho anterior no mesmo endereço, navegador e perfil, **Vendas** passa a aparecer como **PDV/Vendas**. As opções de módulos retiradas e as anotações antigas já preenchidas aparecem em **Anotações de versões anteriores**.

## Executar localmente

Na raiz do projeto, execute `python -m http.server 8000 --bind 127.0.0.1 --directory public` e abra `http://127.0.0.1:8000`. É possível também abrir `public/index.html` diretamente, mas a persistência de rascunho em arquivos locais varia entre navegadores.

## Publicar no Render

1. No [painel do Render](https://dashboard.render.com/), escolha **New → Static Site**.
2. Conecte sua conta GitHub e selecione `andrefranca1291/implantacao-360`. Se estiver usando o ZIP, extraia-o na raiz do seu checkout, adicione o README e a pasta `public` e envie o commit para o GitHub primeiro.
3. Em **Name**, use `implantacao-360` se estiver disponível. O site existente usa a branch `demo-0.2`, que recebe as atualizações sem trocar o endereço. Em um novo site, selecione a branch que contém os arquivos e deixe **Root Directory** vazio.
4. Em **Build Command**, use `echo "Arquivos estaticos prontos"`. Em **Publish Directory**, use `public`. A demo dispensa variáveis de ambiente e dependências.
5. Clique em **Deploy Static Site**. Depois que a publicação estiver ativa, abra a URL `onrender.com` exibida no serviço. Carregue o exemplo fictício no painel, abra o relatório e teste **Imprimir / Salvar PDF**.

## Limites da demonstração

- Use apenas dados fictícios. O exemplo incluído é inventado e parcialmente preenchido para permitir testar o restante do formulário.
- Cada origem, navegador e perfil mantém seu próprio rascunho. Limpar os dados do navegador pode apagar as respostas. A demo mantém um rascunho por navegador e pressupõe edição em uma aba por vez.
- A avaliação fica no rascunho e é incluída no relatório. Para compartilhá-la, use **Imprimir / Salvar PDF**, escolha **Salvar como PDF** no navegador e encaminhe o arquivo.
- Autenticação, permissões, armazenamento centralizado, sincronização, integrações ERP e IA ficam fora desta versão.
