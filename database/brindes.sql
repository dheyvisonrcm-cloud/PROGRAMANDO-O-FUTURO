INSERT INTO brindes (id_monumento, nome_brinde, imagem_url) VALUES
(1, 'Selo Catedral da Sé', NULL),
(2, 'Selo Mirante da Sé', NULL),
(3, 'Selo Mercado do Alto da Sé', NULL),
(4, 'Selo Observatório Astronômico', NULL),
(5, 'Selo Casa de Alceu Valença', NULL),
(6, 'Selo Praça do Marco Zero', NULL),
(7, 'Selo Rosa dos Ventos', NULL),
(8, 'Selo Marco Zero Escultórico', NULL),
(9, 'Selo Paço do Frevo', NULL),
(10, 'Selo Museu Cais do Sertão', NULL),
(11, 'Selo Igreja da Misericórdia', NULL),
(12, 'Selo Ladeira da Misericórdia', NULL),
(13, 'Selo Ponte Maurício de Nassau', NULL),
(14, 'Selo Caixa Cultural Recife', NULL)
RETURNING brinde_id, id_monumento, nome_brinde;