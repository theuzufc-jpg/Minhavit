# Bancadas com sacola única

Hambúrguer, sushi e pizza apenas. Açaí não foi alterado.
No painel da Mypeddi, em Recursos → Montadores → Editar etapas e preços → Ativar bancada visual, a loja Max opta pelo catálogo da bancada. O botão de retorno restaura a configuração anterior. Vincule o produto à bancada no editor de Cardápio.

As páginas sob /montadores não têm sacola nem editor externo. A versão isolada não anuncia envio e mantém a montagem. O cardápio abre um iframe no próprio domínio, valida escolhas e chama ACT.mtadd, a ação existente da sacola. O checkout valida e recalcula no servidor. O total enviado pela bancada não é usado como autoridade. Pizza usa preço por quarto, incluindo os adicionais de tamanho, massa e molho. O código não exige migração no Supabase.
