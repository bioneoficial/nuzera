# Diagramas do Projeto

Este diretório contém todos os diagramas visuais do sistema de cálculo de impostos sobre ganho de capital.

## Arquivos

- **`.png`**: Imagem PNG gerada (para apresentações)

## Lista de Diagramas

### Arquitetura do Sistema
1. **01-high-level-architecture** - Arquitetura de alto nível com todas as camadas
2. **02-clean-architecture-layers** - Camadas da Clean Architecture
3. **09-module-dependency** - Grafo de dependências entre módulos
4. **10-function-hierarchy** - Hierarquia de chamadas de funções

### Fluxo de Dados
5. **03-request-flow** - Fluxo completo de uma requisição (diagrama de sequência)
6. **04-state-evolution** - Evolução do estado durante simulação (máquina de estados)
7. **07-single-simulation-pipeline** - Pipeline de processamento de uma simulação
8. **08-multi-line-processing** - Processamento de múltiplas linhas

### Lógica de Negócio
9. **05-tax-calculation-tree** - Árvore de decisão do cálculo de impostos
10. **06-weighted-average** - Cálculo da média ponderada
11. **13-buy-operation-flow** - Fluxo de operação de compra
12. **14-sell-operation-flow** - Fluxo de operação de venda

### Testes
13. **11-test-pyramid** - Pirâmide de testes (95 testes)
14. **12-test-coverage-flow** - Fluxo de cobertura de testes

### Performance
15. **15-time-complexity** - Análise de complexidade temporal

## Como Gerar as Imagens

### Opção 1: Script Automatizado
```bash
./scripts/generate-diagrams.sh
```

### Opção 2: Manualmente
```bash
# Gerar todos
for file in diagrams/*.mmd; do 
  npx mmdc -i "$file" -o "${file%.mmd}.png" -b transparent
done

# Gerar apenas um
npx mmdc -i diagrams/01-high-level-architecture.mmd \
         -o diagrams/01-high-level-architecture.png \
         -b transparent
```

### Opção 3: Mermaid Live Editor
1. Acesse: https://mermaid.live/
2. Copie o conteúdo de qualquer arquivo `.mmd`
3. Cole no editor
4. Exporte como PNG/SVG

## Formatos Disponíveis

### PNG (Atual)
- Fundo transparente
- Alta resolução
- Pronto para apresentações

### Outros Formatos (Sob Demanda)
```bash
# SVG (vetorial, escalável)
npx mmdc -i diagrams/01-high-level-architecture.mmd \
         -o diagrams/01-high-level-architecture.svg

# PDF
npx mmdc -i diagrams/01-high-level-architecture.mmd \
         -o diagrams/01-high-level-architecture.pdf
```

## Uso nos Documentos

Os diagramas estão referenciados em:
- `DIAGRAMS.md` - Documentação completa com código Mermaid
- `ARCHITECTURE.md` - Referências aos diagramas de arquitetura
- `README.md` - Diagrama de alto nível

## Edição

Para editar um diagrama:
1. Abra o arquivo `.mmd` correspondente
2. Edite a sintaxe Mermaid
3. Regenere a imagem com o script

## Sintaxe Mermaid

Referência rápida:
- `graph TD` - Grafo top-down
- `graph LR` - Grafo left-right
- `sequenceDiagram` - Diagrama de sequência
- `stateDiagram-v2` - Máquina de estados
- `flowchart` - Fluxograma

Documentação completa: https://mermaid.js.org/

## Cores Utilizadas

```
#e1f5ff - Azul claro (Input/Output, Estados iniciais)
#fff4e1 - Amarelo claro (I/O Layer)
#ffe1f5 - Rosa claro (Application Layer)
#e1ffe1 - Verde claro (Domain Layer)
#90EE90 - Verde (Sucesso, Resultados)
#FFB6C1 - Rosa (Processamento)
#FFD700 - Dourado (Entry points, Importantes)
#ff6b6b - Vermelho (Stress tests)
#ffa500 - Laranja (Performance tests)
#87ceeb - Azul céu (Unit tests)
```

## Estatísticas

- **Total de diagramas**: 15
- **Tipos**: 5 (graph, sequence, state, flowchart)
- **Tamanho médio**: ~50-100 KB por PNG
- **Resolução**: Alta (adequada para apresentações)
