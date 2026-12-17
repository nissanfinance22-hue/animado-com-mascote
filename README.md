# CANA & CIA — Gestão de vendas (demonstrativo)

Sistema demonstrativo funcional para salgaderia + caldo de cana:
controle de hoje (entradas, saídas, saldo, copos vendidos), estoque de
salgados, caldo de cana por slot de 50 copos, cozinha com fila de lotes
(aguardando → preparando → pronto entra no estoque), pacotes rápidos
+25/+50, vendas com quem vendeu e hora, entradas e saídas, relatório do dia.

Página única (`index.html`), sem dependências. Os dados da demonstração
salvam no navegador (localStorage) e podem ser reiniciados no Relatório.
