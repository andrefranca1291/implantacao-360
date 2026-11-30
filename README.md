# Implantação 360° · Demo 0.3

Aplicação estática em português para levantamento de requisitos e gestão de implantação ERP. A Demo 0.3 tem 54 campos em oito áreas, com 50 campos de seleção. Vendas, fluxo da fábrica para as lojas e notas fiscais de transferência têm seções próprias.

Em **Outra opção**, o detalhe escrito é opcional. As anotações preenchidas na Demo 0.2 continuam acessíveis e aparecem no relatório quando a atualização acontece no mesmo endereço, navegador e perfil.

## Executar localmente

Na raiz do projeto, execute `python -m http.server 8000 --bind 127.0.0.1 --directory public` e abra `http://127.0.0.1:8000`. É possível também abrir `public/index.html` diretamente, mas a persistência de rascunho em arquivos locais varia entre navegadores.

## Publicar no Render

1. No [painel do Render](https://dashboard.render.com/), escolha **New → Static Site**.
2. Conecte sua conta GitHub e selecione `andrefranca1291/implantacao-360`. Se estiver usando o ZIP, extraia-o na raiz do seu checkout, adicione o README e a pasta `public` e envie o commit para o GitHub primeiro.
3. Em **Name**, use `implantacao-360` se estiver disponível. O site existente usa a branch `demo-0.2`, que pode receber a Demo 0.3 sem trocar o endereço. Em um novo site, selecione a branch que contém os arquivos e deixe **Root Directory** vazio.
4. Em **Build Command**, use `echo "Arquivos estaticos prontos"`. Em **Publish Directory**, use `public`. A demo dispensa variáveis de ambiente e dependências.
5. Clique em **Deploy Static Site**. Depois que a publicação estiver ativa, abra a URL `onrender.com` exibida no serviço. Carregue o exemplo fictício no painel, abra o relatório e teste **Imprimir / Salvar PDF**.

## Limites da demonstração

- Use apenas dados fictícios. O exemplo incluído é inventado e parcialmente preenchido para permitir testar o restante do formulário.
- Cada origem, navegador e perfil mantém seu próprio rascunho. Limpar os dados do navegador pode apagar as respostas. A demo mantém um rascunho por navegador e pressupõe edição em uma aba por vez.
- A avaliação fica no rascunho e é incluída no relatório. Para compartilhá-la, use **Imprimir / Salvar PDF**, escolha **Salvar como PDF** no navegador e encaminhe o arquivo.
- Autenticação, permissões, armazenamento centralizado, sincronização, integrações ERP e IA ficam fora desta versão.
