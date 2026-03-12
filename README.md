# KanbanPro 🗂️

## 📌 Sobre o Projeto

Este projeto consiste em uma aplicação web de gerenciamento de tarefas baseada no modelo **Kanban**.

O objetivo do sistema é permitir que o usuário organize e acompanhe suas tarefas de forma **visual e intuitiva**, utilizando colunas que representam diferentes estágios do progresso das atividades.

Além da visualização em **quadro Kanban**, o sistema também oferece uma **visualização em calendário**, facilitando o acompanhamento das tarefas por data.

A aplicação foi desenvolvida com foco em **simplicidade, organização e facilidade de uso**, permitindo que o usuário gerencie suas atividades de forma prática.

---

## ⚙️ Funcionalidades

### 🔐 Autenticação de Usuário

- Tela de **login** com autenticação por e-mail ou nome de usuário e senha.
- Tela de **cadastro de novo usuário** com confirmação de senha.
- Manutenção da **sessão do usuário autenticado**.
- Opção de **logout** para encerrar a sessão.

---

### 🏠 Tela Inicial (Home)

Após realizar o login, o usuário acessa a tela inicial onde pode:

- 📋 Acessar o **Quadro Kanban**
- 📅 Visualizar tarefas no **Calendário**
- 🚪 **Encerrar sessão** (logout)

---

### 📊 Quadro Kanban

A tela principal do sistema apresenta as tarefas organizadas em colunas conforme o status:

- 🆕 **Nova**
- ⏳ **Pendente**
- 🔄 **Em Andamento**
- ✅ **Concluída**

#### Principais funcionalidades

- Criação de novas tarefas
- Edição de tarefas existentes
- Exclusão de tarefas
- Pesquisa de tarefas por título
- Organização visual em formato **Kanban**
- Movimentação de tarefas entre colunas com **drag & drop**
- Atualização automática do **status da tarefa**
- Visualização rápida das informações da tarefa

Cada cartão de tarefa exibe:

- **Título**
- **Descrição resumida**
- **Data de início**
- **Data prevista**
- **Status atual**

Caso a **data prevista já tenha passado** e a tarefa ainda não esteja concluída, o sistema indica que a tarefa está **em atraso**.

---

### 📅 Visualização em Calendário

A aplicação também oferece uma visualização das tarefas em **formato de calendário**, permitindo acompanhar as atividades de acordo com data prevista ou data de criação

Funcionalidades disponíveis:

- ⬅️➡️ Navegação entre períodos
- 📍 Exibição das tarefas como **eventos no calendário**
- ✏️ Abertura do **modal de edição** ao clicar em uma tarefa

---

## 📝 Estrutura das Tarefas

Cada tarefa possui os seguintes campos:

- **Título** *(obrigatório)*
- **Descrição**
- **Data de início**
- **Data prevista**
- **Status**

---

## 🎯 Objetivo do Projeto

O objetivo deste projeto é demonstrar a implementação de um **sistema completo de gerenciamento de tarefas**, utilizando organização visual, interação do usuário e manipulação de dados em uma aplicação web.

O sistema busca facilitar o planejamento e acompanhamento de atividades por meio de uma interface clara e intuitiva baseada no modelo **Kanban**.