# MINHAVIT

Lojas virtuais e cardápios no link, com Pix direto na conta do lojista.

- Next.js (Vercel) + Supabase (banco, login e fotos)
- Variáveis na Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (secreta)

## MinhaVit 3D: estado atual

O editor aceita GLB de até 25 MB, permite informar medidas reais e mostra um visualizador com RA quando o aparelho/navegador suportam. A captura guiada usa a câmera no próprio navegador: quatro etapas e 24 fotos, com avisos indicativos de luz e detalhe. As fotos permanecem na memória do aparelho enquanto a tela estiver aberta e são descartadas ao fechar. Não há estimativa automática confiável de escala, peso, ângulo ou movimento do alimento.

**Geração automática por fotos ainda não está disponível.** O endpoint `/api/painel/food3d` recusa o envio com 503, sem mandar fotos para terceiros. Para ativar uma solução sem API paga, é preciso provisionar e medir um worker próprio com capacidade suficiente de reconstrução, segmentação e conversão para GLB. O plano Oracle Always Free CPU não fornece a GPU CUDA usada pelo Gaussian Splatting de referência; tempo de 2–3 minutos, 100 lojas e 2 MB por GLB não foram comprovados. Não anuncie modelos gratuitos gerados por foto até um teste real de ponta a ponta.

Há um [ensaio local de OpenMVS](3d/reconstruct.py) que recebe 24 JPG e tenta produzir um GLB com ferramentas instaladas por você. Exemplo: `python3 3d/reconstruct.py ./fotos ./resultado.glb --pipeline /opt/openMVS/scripts/python/MvgMvsPipeline.py`. O OpenMVS e o binário TransformScene precisam estar instalados. O ensaio não tem fila, endpoint, segmentação, calibração, armazenamento nem execução em produção. Verifique o resultado com fotos reais antes de desenhar o serviço.

O cadastro volta a oferecer **Loja** e **Delivery**. Preços, duração do teste, domínio próprio, bot automático e novas faixas de assinatura descritos no planejamento ainda precisam de implementação e migração explícita; o site mantém as condições atuais enquanto isso.
