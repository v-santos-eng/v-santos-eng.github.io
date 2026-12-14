// Address, title and description of every page, in both languages.
export const pages = [
  {
    src: 'home.html',
    pt: {
      path: '',
      title: 'Vinícius Santos, engenheiro mecânico: operações, dados e automação',
      description: 'Engenheiro mecânico na interseção de operações, dados e automação: planejamento de produção, simulação de sistemas, dashboards e scripts.',
      shareTitle: 'Vinícius Santos, engenheiro mecânico',
      shareText: 'Faço operação complicada rodar como se fosse simples.',
    },
    en: {
      path: 'en/',
      title: 'Vinícius Santos, mechanical engineer: operations, data and automation',
      description: 'Mechanical engineer working where operations, data and automation meet: production planning, system simulation, dashboards and scripts.',
      shareTitle: 'Vinícius Santos, mechanical engineer',
      shareText: 'I make complicated operations run like simple ones.',
    },
  },
  {
    src: 'exports.html',
    pt: { path: 'projetos/exportacoes/', title: 'Muitas exportações, uma tabela | Vinícius Santos', description: 'Um script em Python que reúne exportações em CSV em uma pasta de trabalho do Excel pronta para o Power BI.' },
    en: { path: 'en/projects/exports/', title: 'Many exports, one table | Vinícius Santos', description: 'A Python script that flattens CSV exports into one Excel workbook ready for Power BI.' },
  },
  {
    src: 'packaging.html',
    pt: { path: 'projetos/embalagem/', title: 'Fluxo de embalagem | Vinícius Santos', description: 'Um processo de unidades de manuseio no SAP, pronto para implementação, para eliminar lançamentos manuais entre a embalagem e o fechamento da ordem.' },
    en: { path: 'en/projects/packaging/', title: 'Packaging flow | Vinícius Santos', description: 'A handling unit process in SAP, ready to implement, to remove manual postings between packing and closing the order.' },
  },
  {
    src: 'delivery.html',
    pt: { path: 'projetos/entregas/', title: 'Indicadores de entrega | Vinícius Santos', description: 'Um dashboard em Power BI para vendas e produção acompanharem o plano pelos mesmos indicadores.' },
    en: { path: 'en/projects/delivery/', title: 'Delivery indicators | Vinícius Santos', description: 'A Power BI dashboard for sales and production to follow the plan from the same indicators.' },
  },
  {
    src: 'simulation.html',
    pt: { path: 'projetos/simulacao/', title: 'Simulação de sistemas | Vinícius Santos', description: 'A vazão de um sistema de transportadores verificada em um modelo no Emulate3D, ainda na fase de projeto.' },
    en: { path: 'en/projects/simulation/', title: 'System simulation | Vinícius Santos', description: 'The throughput of a conveyor system checked in an Emulate3D model while it was still a design.' },
  },
];
