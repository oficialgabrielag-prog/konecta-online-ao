-- Adiciona subcategorias partilhadas entre a versão web e a aplicação nativa.
alter table public.organizations
  add column if not exists subcategory text;

alter table public.projects
  add column if not exists subcategory text;

comment on column public.organizations.subcategory is
  'Subcategoria selecionada no formulário da organização KONECTA.';

comment on column public.projects.subcategory is
  'Subcategoria selecionada no formulário do projeto KONECTA.';
