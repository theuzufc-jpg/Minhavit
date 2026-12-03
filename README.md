# MINHAVIT

Lojas virtuais e cardápios no link, com Pix direto na conta do lojista.

- Next.js (Vercel) + Supabase (banco, login e fotos)
- Variáveis na Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (secreta)

## MinhaVit 3D: estado atual

O Cardápio 3D está bloqueado para novas criações. O lojista de comida pode entrar uma vez na **lista de interesse** pelo menu MinhaVit 3D ou pelo editor de produto. O registro fica na configuração da loja, e a central do dono mostra a ordem de inscrição e um atalho de WhatsApp para conversar com cada interessado. A posição é uma ordem de interesse, não uma fila de geração ou garantia de vaga. O visualizador continua disponível para modelos que já haviam sido publicados.

**Geração automática por fotos ainda não está disponível.** O endpoint `/api/painel/food3d` recusa o envio com 503, sem mandar fotos para terceiros. A antiga captura guiada e o envio de GLB foram ocultados enquanto a geração está bloqueada. Para ativar uma solução sem API paga, é preciso provisionar e medir um worker próprio com capacidade suficiente de reconstrução, segmentação e conversão para GLB. O plano Oracle Always Free CPU não fornece a GPU CUDA usada pelo Gaussian Splatting de referência; tempo de 2–3 minutos, 100 lojas e 2 MB por GLB não foram comprovados.

Há um [ensaio local de OpenMVS](3d/reconstruct.py) que recebe 24 JPG e tenta produzir um GLB com ferramentas instaladas por você. Exemplo: `python3 3d/reconstruct.py ./fotos ./resultado.glb --pipeline /opt/openMVS/scripts/python/MvgMvsPipeline.py`. O OpenMVS e o binário TransformScene precisam estar instalados. O ensaio não tem fila, endpoint, segmentação, calibração, armazenamento nem execução em produção. Verifique o resultado com fotos reais antes de desenhar o serviço.

O cadastro volta a oferecer **Loja** e **Delivery**. Preços, duração do teste, domínio próprio, bot automático e novas faixas de assinatura descritos no planejamento ainda precisam de implementação e migração explícita; o site mantém as condições atuais enquanto isso.
