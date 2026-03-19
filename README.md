# 💳 FinBot — Assistente Financeiro com IA

Assistente financeiro inteligente construído com **React** e **IA generativa (Anthropic Claude)**, desenvolvido como solução para o desafio de experiência digital no relacionamento financeiro.

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| 💬 **Chat com IA** | Perguntas e respostas sobre finanças com contexto persistente na sessão |
| 📊 **Simulador** | Calculadora de empréstimo (Tabela Price) e investimento (juros compostos) com sliders interativos |
| ❓ **FAQ inteligente** | 7 perguntas frequentes com tags por categoria (Investimento, Crédito, Básico) |
| 🕐 **Histórico** | Registro automático das conversas no `localStorage` |

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/finbot-assistente-financeiro.git
cd finbot-assistente-financeiro

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:5173`

### Build para produção

```bash
npm run build
```

## ⚠️ Importante — API Key

Este projeto usa a **Anthropic API** diretamente do frontend para fins de demonstração acadêmica.

> **Em produção**, nunca exponha sua chave de API no cliente. Crie um backend (ex: FastAPI, Express) que faça o proxy das requisições e proteja a chave.

A chamada está em `src/FinBot.jsx` na função `askClaude`. Para testar, você precisará configurar um proxy local ou adaptar o projeto para usar variáveis de ambiente com um servidor intermediário.

## 🏗️ Estrutura do projeto

```
finbot/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── src/
    ├── main.jsx        # Entrypoint React
    ├── App.jsx         # Wrapper da aplicação
    ├── index.css       # Estilos globais / body
    ├── FinBot.jsx      # Componente principal + subcomponentes
    └── FinBot.css      # Todos os estilos do FinBot
```

## 🎨 Decisões de UX

- **Persistência de contexto**: o histórico de mensagens é mantido na sessão para respostas contextualizadas
- **Microinterações**: animações de entrada, hover nos cards, pop nos valores dos sliders
- **Chips de sugestão**: atalhos para as perguntas mais comuns
- **System prompt especializado**: o assistente recusa perguntas fora do escopo financeiro
- **Indicador de digitação**: feedback visual enquanto a IA processa a resposta

## 🛠️ Tecnologias

- [React 18](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Anthropic API — Claude Sonnet](https://www.anthropic.com/)

## 📚 Conceitos aplicados

- IA Generativa com LLM (Anthropic Claude)
- Gerenciamento de histórico de conversa (multi-turn)
- Simulações financeiras: Tabela Price, Juros Compostos
- UX com foco em clareza, segurança e personalização
- Persistência de dados com `localStorage`

---

Desenvolvido como projeto final da trilha de IA, Python, Dados e UX.
