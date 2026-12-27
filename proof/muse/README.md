# Gerente Mypeddi • prova Muse somente leitura

Aplicação isolada, não importada pelo site da Mypeddi. Sem conexão com Supabase, compradores, pedidos, vendas, pagamentos ou produção. O preview recusa tráfego em `VERCEL_ENV=production`. O nome da loja e o papel do operador vêm de uma única fixture local; o login por senha só cria usuários fictícios dentro do preview, não é o login de uma conta real da Mypeddi.

**5 minutos (um lojista de 18+ com seu próprio Muse):**

1. No app Muse, peça um conector personalizado MCP Streamable HTTP com OAuth e registro dinâmico; passe a URL HTTPS exata do preview seguida de `/mcp`. Não passe credenciais no chat.
2. Abra a tela “Entrar na Mypeddi de teste” indicada pelo Muse. Crie um identificador fictício (por exemplo, `brasa.teste`; de 6 a 40 caracteres, sem e-mail) e uma senha nova de 12 a 96 caracteres só para a prova. Não digite e-mail de verdade nem uma senha usada em outro serviço.
3. Confirme somente leitura. No Muse pergunte: “Qual loja, cargo e leitura foram autorizados?”. Esperado: Hamburgueria Horizonte (fictícia), Dono, somente leitura.
4. No mesmo navegador acesse `/prova/desconectar`, clique em “Revogar acesso agora” e repita a pergunta. Peça ao Muse que chame a ferramenta novamente, em vez de repetir a mensagem anterior. Reconectar exige login/consentimento novo.
5. Se o Muse não abrir a tela, ou falhar na volta, anote o texto exato do erro sem copiar a URL se ela contiver parâmetros, códigos ou tokens.

O teste automatizado conduz descoberta, registro dinâmico, OAuth Authorization Code com PKCE, autorização explícita, chamada do MCP e revogação, usando um cliente local, não o Muse. Inclui recusa do acesso anônimo e de ações de escrita. O acesso é temporário; não há refresh token. Revogação imediata é garantida pela página da prova e participação do servidor a cada consulta; a ação “Desconectar” do Muse só revoga no servidor se o Muse chamar o endpoint de revogação. Um texto anterior pode permanecer visível no histórico da IA.

Para servir o preview é necessário um Vercel Blob **privado e exclusivo** para o estado sintético; a função não usa armazenamento em memória na Vercel. O armazenamento usa leitura da origem e gravação condicional. A app falha fechada (503) se o armazenamento privado não responder. A instalação e o teste local são `npm ci` e `npm test`; para o teste de conexão de verdade, a participação de um adulto no próprio Muse ainda é indispensável.
