# MINHAVIT

Lojas virtuais e cardápios no link, com Pix direto na conta do lojista.

- Next.js (Vercel) + Supabase (banco, login e fotos)
- Variáveis na Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (secreta)

## Geração de comida 3D no painel

O lojista salva um prato, abre a edição, tira de 1 a 4 fotos da mesma comida (frente primeiro), toca em **Gerar comida em 3D** e acompanha a tarefa. O servidor envia as fotos para a API Meshy Multi-Image to 3D v2, importa o GLB para o armazenamento da loja e mostra uma prévia. O modelo só aparece no cardápio quando o lojista toca em **Aprovar e publicar**. A visualização em RA depende do aparelho e do navegador.

Para ativar em produção, configure `MESHY_API_KEY` **somente no servidor da MINHAVIT** na Vercel, com créditos disponíveis na conta de API Meshy. Nenhum lojista precisa de chave. Sem a variável, o painel informa que a geração está indisponível e não envia fotos. Há um limite inicial de uma geração por loja a cada 24 horas para controlar custos; o envio de GLB próprio continua disponível. Verifique o preço atual por tarefa antes de disponibilizar a função comercialmente. Teste a criação e a importação de um GLB real após configurar a chave, pois o build não testa o serviço externo.
