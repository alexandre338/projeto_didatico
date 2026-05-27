import type { CSSProperties, ReactNode } from 'react';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  ConfigProvider,
  Collapse,
  DatePicker,
  Divider,
  Drawer,
  Dropdown,
  Flex,
  Form,
  Input,
  Layout,
  Menu,
  Modal,
  Pagination,
  Popover,
  Progress,
  Radio,
  Segmented,
  Select,
  Slider,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Timeline,
  Tooltip,
  Tree,
  Upload,
  message,
  theme,
} from 'antd';
import type { MenuProps, TableColumnsType } from 'antd';
import {
  Bell,
  Blocks,
  ChartColumnBig,
  Clipboard,
  Columns3,
  Component,
  Copy,
  Gauge,
  Home,
  LayoutDashboard,
  Menu as MenuIcon,
  Moon,
  PanelLeft,
  Search,
  Settings,
  Sparkles,
  Sun,
  Table2,
  User,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  Treemap,
  XAxis,
  YAxis,
} from 'recharts';
import { componentCatalog, createLightDoc, getDoc } from './data/componentCatalog';
import type { ComponentDoc, DemoSection, ThemeName } from './types';

const { Header, Sider, Content } = Layout;

const menuItems: MenuProps['items'] = [
  { key: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { key: 'forms', icon: <Clipboard size={18} />, label: 'Formulários' },
  { key: 'tables', icon: <Table2 size={18} />, label: 'Tabelas' },
  { key: 'charts', icon: <ChartColumnBig size={18} />, label: 'Dashboards' },
  { key: 'navigation', icon: <MenuIcon size={18} />, label: 'Navegação' },
  { key: 'components', icon: <Component size={18} />, label: 'Componentes' },
  { key: 'layout', icon: <Columns3 size={18} />, label: 'Layout' },
  { key: 'behavior', icon: <Sparkles size={18} />, label: 'Comportamento' },
  { key: 'settings', icon: <Settings size={18} />, label: 'Configurações' },
];

const tableData = Array.from({ length: 18 }, (_, index) => ({
  key: index + 1,
  cliente: `Cliente ${String(index + 1).padStart(2, '0')}`,
  status: ['Ativo', 'Pendente', 'Bloqueado'][index % 3],
  categoria: ['Varejo', 'Distribuidor', 'Indústria'][index % 3],
  valor: 1200 + index * 315,
  uf: ['SP', 'RJ', 'MG', 'PR'][index % 4],
}));

const columns: TableColumnsType<(typeof tableData)[number]> = [
  { title: 'Cliente', dataIndex: 'cliente', fixed: 'left', width: 150 },
  {
    title: 'Status',
    dataIndex: 'status',
    filters: [
      { text: 'Ativo', value: 'Ativo' },
      { text: 'Pendente', value: 'Pendente' },
      { text: 'Bloqueado', value: 'Bloqueado' },
    ],
    onFilter: (value, record) => record.status === value,
    render: (status) => <Tag color={status === 'Ativo' ? 'green' : status === 'Pendente' ? 'gold' : 'red'}>{status}</Tag>,
  },
  { title: 'Categoria', dataIndex: 'categoria' },
  { title: 'UF', dataIndex: 'uf', width: 90 },
  { title: 'Valor', dataIndex: 'valor', sorter: (a, b) => a.valor - b.valor, render: (value) => `R$ ${value.toLocaleString('pt-BR')}` },
  { title: 'Responsável', render: (_, row) => `Equipe ${row.key % 4 || 4}` },
];

const chartData = [
  { name: 'Jan', valor: 420, meta: 360 },
  { name: 'Fev', valor: 540, meta: 420 },
  { name: 'Mar', valor: 490, meta: 440 },
  { name: 'Abr', valor: 680, meta: 510 },
  { name: 'Mai', valor: 730, meta: 590 },
];

const pieData = [
  { name: 'ERP', value: 42 },
  { name: 'CRM', value: 28 },
  { name: 'BI', value: 18 },
  { name: 'Portal', value: 12 },
];

const heatCells = Array.from({ length: 20 }, (_, index) => ({ label: index + 1, value: 20 + ((index * 17) % 80) }));

const InspectionContext = createContext<((doc: ComponentDoc) => void) | undefined>(undefined);

interface InspectableProps {
  docId: string;
  label?: string;
  children: ReactNode;
  onFocusDoc: (doc: ComponentDoc) => void;
  learningMode: boolean;
  className?: string;
  style?: CSSProperties;
  onInspect?: (doc: ComponentDoc) => void;
}

function Inspectable({ docId, label, children, onFocusDoc, learningMode, className, style, onInspect }: InspectableProps) {
  const doc = getDoc(docId);
  const inspectFromContext = useContext(InspectionContext);

  return (
    <Tooltip title={`${doc.name}: ${doc.purpose}`} mouseEnterDelay={0.15}>
      <div
        className={`inspectable ${className ?? ''}`}
        onMouseEnter={() => onFocusDoc(doc)}
        onClick={(event) => {
          event.stopPropagation();
          onFocusDoc(doc);
          (onInspect ?? inspectFromContext)?.(doc);
        }}
        style={style}
      >
        {learningMode && <span className="learn-label">{label ?? doc.name.toUpperCase()}</span>}
        {children}
      </div>
    </Tooltip>
  );
}

function DocumentationPanel({ doc, onCopyPrompt }: { doc: ComponentDoc; onCopyPrompt: () => void }) {
  const sections = [
    ['Nome', doc.name],
    ['Categoria', doc.category],
    ['Tipo', doc.type],
    ['Finalidade', doc.purpose],
    ['Quando utilizar', doc.whenToUse],
    ['Quando evitar', doc.whenToAvoid],
  ];

  return (
    <aside className="doc-panel">
      <div className="doc-panel__header">
        <div>
          <span className="eyebrow">Documentação dinâmica</span>
          <h2>{doc.name}</h2>
        </div>
        <Tag color="blue">{doc.library}</Tag>
      </div>
      <div className="doc-grid">
        {sections.map(([title, value]) => (
          <div key={title}>
            <strong>{title}</strong>
            <p>{value}</p>
          </div>
        ))}
      </div>
      <Divider />
      <strong>Boas práticas</strong>
      <ul>{doc.bestPractices.map((item) => <li key={item}>{item}</li>)}</ul>
      <strong>Exemplos corporativos</strong>
      <Space wrap>{doc.examples.map((item) => <Tag key={item}>{item}</Tag>)}</Space>
      <Divider />
      <strong>Propriedades comuns</strong>
      <p>{doc.commonProps.join(', ')}</p>
      <strong>Eventos suportados</strong>
      <p>{doc.events.join(', ')}</p>
      <Divider />
      <strong>Exemplo React</strong>
      <pre><code>{doc.reactCode}</code></pre>
      <strong>Prompt para IA</strong>
      <div className="prompt-box">
        <p>{doc.aiPrompt}</p>
        <Button icon={<Copy size={16} />} onClick={onCopyPrompt}>Copiar</Button>
      </div>
    </aside>
  );
}

type LabProps = Pick<InspectableProps, 'onFocusDoc' | 'learningMode' | 'onInspect'>;

function LayoutLab({ onFocusDoc, learningMode, onInspect }: LabProps) {
  const [left, setLeft] = useState(4);
  const [gap, setGap] = useState(16);
  const right = 12 - left;

  return (
    <section className="section-band">
      <h1>Layout</h1>
      <div className="layout-lab">
        <Inspectable docId="header" label="CONTAINER" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Container responsivo" size="small">Delimita largura, espaçamento e ritmo visual da aplicação.</Card>
        </Inspectable>
        <div className="controls-row">
          <label>Coluna esquerda: {left}/12</label>
          <Slider min={2} max={10} value={left} onChange={setLeft} />
          <label>Espaçamento: {gap}px</label>
          <Slider min={0} max={32} step={4} value={gap} onChange={setGap} />
        </div>
        <div className="grid-demo" style={{ gap }}>
            <Inspectable docId="sidebar" label="ROW" onFocusDoc={onFocusDoc} learningMode={learningMode} onInspect={onInspect}>
              <div className="grid-scale">{Array.from({ length: 12 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
            </Inspectable>
            <div className="grid-row" style={{ gap }}>
            <Inspectable docId="button" label="COLUMN" onFocusDoc={onFocusDoc} learningMode={learningMode} onInspect={onInspect} className="grid-column" >
              <div style={{ gridColumn: `span ${left}` }}>Coluna A - {left}/12</div>
            </Inspectable>
            <Inspectable docId="input" label="COLUMN" onFocusDoc={onFocusDoc} learningMode={learningMode} onInspect={onInspect} className="grid-column">
              <div style={{ gridColumn: `span ${right}` }}>Coluna B - {right}/12</div>
            </Inspectable>
          </div>
          <Flex gap={gap} wrap="wrap" align="center">
            {['Flex', 'Stack', 'Alinhamento', 'Quebra'].map((item) => <Tag key={item} color="processing">{item}</Tag>)}
          </Flex>
        </div>
      </div>
    </section>
  );
}

function ComponentsLab({ onFocusDoc, learningMode }: LabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const light = (id: string, name: string) => createLightDoc(id, name, 'Componentes');

  return (
    <section className="section-band">
      <h1>Componentes</h1>
      <div className="component-grid">
        <Inspectable docId="button" label="BUTTON" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Button type="primary" loading={false}>Salvar</Button>
        </Inspectable>
        <Inspectable docId="input" label="INPUT" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Input placeholder="Buscar cliente" prefix={<Search size={16} />} />
        </Inspectable>
        <Inspectable docId="input" label="TEXTAREA" onFocusDoc={() => onFocusDoc(light('textarea', 'Textarea'))} learningMode={learningMode}>
          <Input.TextArea placeholder="Observações" rows={3} />
        </Inspectable>
        <Inspectable docId="select" label="SELECT" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Select placeholder="Status" options={[{ value: 'ativo', label: 'Ativo' }, { value: 'pendente', label: 'Pendente' }]} />
        </Inspectable>
        <Inspectable docId="button" label="CHECKBOX" onFocusDoc={() => onFocusDoc(light('checkbox', 'Checkbox'))} learningMode={learningMode}>
          <Checkbox>Receber alertas</Checkbox>
        </Inspectable>
        <Inspectable docId="button" label="RADIO" onFocusDoc={() => onFocusDoc(light('radio', 'Radio'))} learningMode={learningMode}>
          <Radio.Group defaultValue="mes"><Radio value="mes">Mês</Radio><Radio value="ano">Ano</Radio></Radio.Group>
        </Inspectable>
        <Inspectable docId="input" label="DATEPICKER" onFocusDoc={() => onFocusDoc(light('datepicker', 'DatePicker'))} learningMode={learningMode}>
          <DatePicker />
        </Inspectable>
        <Inspectable docId="button" label="UPLOAD" onFocusDoc={() => onFocusDoc(light('upload', 'Upload'))} learningMode={learningMode}>
          <Upload beforeUpload={() => false}><Button>Enviar arquivo</Button></Upload>
        </Inspectable>
        <Inspectable docId="button" label="SWITCH" onFocusDoc={() => onFocusDoc(light('switch', 'Switch'))} learningMode={learningMode}>
          <Switch checkedChildren="ON" unCheckedChildren="OFF" defaultChecked />
        </Inspectable>
        <Inspectable docId="alert" label="TAG" onFocusDoc={() => onFocusDoc(light('tag', 'Tag'))} learningMode={learningMode}>
          <Tag color="green">Aprovado</Tag>
        </Inspectable>
        <Inspectable docId="alert" label="BADGE" onFocusDoc={() => onFocusDoc(light('badge', 'Badge'))} learningMode={learningMode}>
          <Badge count={5}><Avatar icon={<Bell size={16} />} /></Badge>
        </Inspectable>
        <Inspectable docId="alert" label="TOOLTIP" onFocusDoc={() => onFocusDoc(light('tooltip', 'Tooltip'))} learningMode={learningMode}>
          <Tooltip title="Ajuda contextual"><Button>Ajuda</Button></Tooltip>
        </Inspectable>
        <Inspectable docId="alert" label="POPOVER" onFocusDoc={() => onFocusDoc(light('popover', 'Popover'))} learningMode={learningMode}>
          <Popover content="Conteúdo complementar"><Button>Detalhes</Button></Popover>
        </Inspectable>
        <Inspectable docId="alert" label="ALERT" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Alert type="success" message="Cadastro salvo" showIcon />
        </Inspectable>
        <Inspectable docId="button" label="CARD" onFocusDoc={() => onFocusDoc(light('card', 'Card'))} learningMode={learningMode}>
          <Card size="small" title="Card KPI">R$ 128 mil</Card>
        </Inspectable>
        <Inspectable docId="tabs" label="TABS" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Tabs size="small" items={[{ key: '1', label: 'Geral', children: 'Dados gerais' }, { key: '2', label: 'Histórico', children: 'Movimentações' }]} />
        </Inspectable>
        <Inspectable docId="modal" label="MODAL" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Button onClick={() => setModalOpen(true)}>Abrir modal</Button>
        </Inspectable>
        <Inspectable docId="drawer" label="DRAWER" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Button onClick={() => setDrawerOpen(true)}>Abrir drawer</Button>
        </Inspectable>
        <Inspectable docId="tabs" label="TIMELINE" onFocusDoc={() => onFocusDoc(light('timeline', 'Timeline'))} learningMode={learningMode}>
          <Timeline items={[{ children: 'Criado' }, { children: 'Aprovado' }]} />
        </Inspectable>
        <Inspectable docId="sidebar" label="TREE" onFocusDoc={() => onFocusDoc(light('tree', 'Tree'))} learningMode={learningMode}>
          <Tree treeData={[{ title: 'Empresa', key: '0', children: [{ title: 'Filial SP', key: '1' }] }]} />
        </Inspectable>
      </div>
      <Collapse items={[{ key: '1', label: 'Collapse', children: 'Conteúdo expansível com animação de 300ms.' }]} />
      <Modal title="Exemplo de Modal" open={modalOpen} onOk={() => setModalOpen(false)} onCancel={() => setModalOpen(false)}>Use para decisões curtas e importantes.</Modal>
      <Drawer title="Exemplo de Drawer" open={drawerOpen} onClose={() => setDrawerOpen(false)}>Use para detalhes laterais mantendo contexto.</Drawer>
    </section>
  );
}

function TablesLab({ onFocusDoc, learningMode }: Pick<InspectableProps, 'onFocusDoc' | 'learningMode'>) {
  return (
    <section className="section-band">
      <h1>Tabelas</h1>
      <Space wrap className="explain-tags">
        {['Simples', 'Paginada', 'Filtrável', 'Agrupada', 'Ordenação', 'Coluna congelada', 'Scroll horizontal', 'Scroll vertical'].map((item) => <Tag key={item}>{item}</Tag>)}
      </Space>
      <Inspectable docId="table" label="TABLE" onFocusDoc={onFocusDoc} learningMode={learningMode}>
        <Table columns={columns} dataSource={tableData} pagination={{ pageSize: 6 }} scroll={{ x: 900, y: 320 }} summary={() => <Table.Summary><Table.Summary.Row><Table.Summary.Cell index={0} colSpan={6}>Resumo: use filtros para reduzir ruído e ordenação para priorizar análise.</Table.Summary.Cell></Table.Summary.Row></Table.Summary>} />
      </Inspectable>
      <Pagination total={85} pageSize={10} showSizeChanger />
    </section>
  );
}

function DashboardLab({ onFocusDoc, learningMode }: Pick<InspectableProps, 'onFocusDoc' | 'learningMode'>) {
  return (
    <section className="section-band">
      <h1>Dashboard</h1>
      <div className="kpi-grid">
        {['Receita', 'Pedidos', 'SLA', 'Conversão'].map((title, index) => (
          <Inspectable key={title} docId="chart" label="KPI" onFocusDoc={onFocusDoc} learningMode={learningMode}>
            <Card size="small"><span>{title}</span><strong>{[128, 842, 97, 32][index]}{index === 2 ? '%' : index === 3 ? '%' : 'k'}</strong></Card>
          </Inspectable>
        ))}
      </div>
      <div className="chart-grid">
        <Inspectable docId="chart" label="BAR CHART" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Barras" size="small"><ResponsiveContainer height={220}><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><ChartTooltip /><Bar dataKey="valor" fill="#2476d2" /></BarChart></ResponsiveContainer></Card>
        </Inspectable>
        <Inspectable docId="chart" label="LINE CHART" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Linhas" size="small"><ResponsiveContainer height={220}><LineChart data={chartData}><XAxis dataKey="name" /><YAxis /><ChartTooltip /><Line dataKey="meta" stroke="#e57a44" strokeWidth={3} /></LineChart></ResponsiveContainer></Card>
        </Inspectable>
        <Inspectable docId="chart" label="PIE" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Pizza" size="small"><ResponsiveContainer height={220}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" outerRadius={78}>{pieData.map((_, index) => <Cell key={index} fill={['#2476d2', '#e57a44', '#43a047', '#8f52cc'][index]} />)}</Pie><ChartTooltip /></PieChart></ResponsiveContainer></Card>
        </Inspectable>
        <Inspectable docId="chart" label="TREEMAP" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Treemap" size="small"><ResponsiveContainer height={220}><Treemap data={pieData} dataKey="value" nameKey="name" stroke="#fff" fill="#43a047" /></ResponsiveContainer></Card>
        </Inspectable>
        <Inspectable docId="chart" label="HEATMAP" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Heatmap" size="small"><div className="heatmap">{heatCells.map((cell) => <span key={cell.label} style={{ opacity: cell.value / 100 }}>{cell.label}</span>)}</div></Card>
        </Inspectable>
        <Inspectable docId="chart" label="GAUGE" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Card title="Gauge" size="small"><Progress type="dashboard" percent={78} format={(value) => `${value}%`} /></Card>
        </Inspectable>
      </div>
    </section>
  );
}

function NavigationLab({ onFocusDoc, learningMode }: Pick<InspectableProps, 'onFocusDoc' | 'learningMode'>) {
  return (
    <section className="section-band">
      <h1>Navegação</h1>
      <div className="navigation-lab">
        <Inspectable docId="sidebar" label="MENU LATERAL" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Menu mode="inline" selectedKeys={['clientes']} items={[{ key: 'clientes', label: 'Clientes' }, { key: 'pedidos', label: 'Pedidos' }]} />
        </Inspectable>
        <Inspectable docId="tabs" label="MENU SUPERIOR" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Menu mode="horizontal" selectedKeys={['cadastros']} items={[{ key: 'cadastros', label: 'Cadastros' }, { key: 'relatorios', label: 'Relatórios' }]} />
        </Inspectable>
        <Inspectable docId="tabs" label="BREADCRUMB" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Breadcrumb items={[{ title: <Home size={14} /> }, { title: 'Clientes' }, { title: 'Detalhe' }]} />
        </Inspectable>
        <Inspectable docId="tabs" label="DROPDOWN" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <Dropdown menu={{ items: [{ key: '1', label: 'Exportar' }, { key: '2', label: 'Importar' }] }}><Button>Ações</Button></Dropdown>
        </Inspectable>
        <Inspectable docId="tabs" label="MEGA MENU" onFocusDoc={onFocusDoc} learningMode={learningMode}>
          <div className="mega-menu"><strong>Operações</strong><span>Pedidos</span><span>Financeiro</span><span>Logística</span></div>
        </Inspectable>
      </div>
    </section>
  );
}

function BehaviorLab({ onFocusDoc, learningMode }: Pick<InspectableProps, 'onFocusDoc' | 'learningMode'>) {
  return (
    <section className="section-band">
      <h1>Comportamento</h1>
      <div className="behavior-grid">
        {[
          ['Hover', 'Realça item ao aproximar cursor'],
          ['Focus', 'Mostra foco por teclado'],
          ['Active', 'Confirma interação pressionada'],
          ['Disabled', 'Bloqueia ação indisponível'],
          ['Loading', 'Indica processamento'],
          ['Success', 'Confirma resultado positivo'],
          ['Error', 'Expõe falha ou validação'],
          ['Empty State', 'Orienta quando não há dados'],
        ].map(([title, desc]) => (
          <Inspectable key={title} docId="alert" label={title.toUpperCase()} onFocusDoc={onFocusDoc} learningMode={learningMode}>
            <Card size="small" className="behavior-card"><strong>{title}</strong><span>{desc}</span></Card>
          </Inspectable>
        ))}
      </div>
      <Alert type="info" showIcon message="Estados visuais devem ser previsíveis, rápidos e coerentes com a ação do usuário." />
    </section>
  );
}

function SettingsLab() {
  return (
    <section className="section-band">
      <h1>Configurações</h1>
      <Form layout="vertical" className="settings-form">
        <Form.Item label="Nome do sistema"><Input defaultValue="Laboratório de Componentes Web" /></Form.Item>
        <Form.Item label="Modo aprendizado"><Switch defaultChecked /></Form.Item>
        <Form.Item label="Densidade"><Segmented options={['Confortável', 'Compacta']} /></Form.Item>
      </Form>
    </section>
  );
}

export default function App() {
  const [section, setSection] = useState<DemoSection>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [learningMode, setLearningMode] = useState(true);
  const [themeName, setThemeName] = useState<ThemeName>('cold');
  const [selectedDoc, setSelectedDoc] = useState<ComponentDoc>(componentCatalog.header);
  const [inspectOpen, setInspectOpen] = useState(false);
  const { defaultAlgorithm, darkAlgorithm } = theme;

  const algorithm = themeName === 'dark' ? darkAlgorithm : defaultAlgorithm;
  const themeClass = `theme-${themeName}`;

  const focusDoc = useCallback((doc: ComponentDoc) => {
    setSelectedDoc(doc);
  }, []);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(selectedDoc.aiPrompt);
    message.success('Prompt copiado');
  };

  const openInspection = useCallback((doc: ComponentDoc) => {
    setSelectedDoc(doc);
    setInspectOpen(true);
  }, []);

  const page = useMemo(() => {
    const props = { onFocusDoc: focusDoc, learningMode };
    if (section === 'layout') return <LayoutLab {...props} />;
    if (section === 'components' || section === 'forms') return <ComponentsLab {...props} />;
    if (section === 'tables') return <TablesLab {...props} />;
    if (section === 'charts' || section === 'dashboard') return <DashboardLab {...props} />;
    if (section === 'navigation') return <NavigationLab {...props} />;
    if (section === 'settings') return <SettingsLab />;
    return <BehaviorLab {...props} />;
  }, [focusDoc, section, learningMode]);

  return (
    <ConfigProvider
      theme={{
        algorithm,
        token: {
          colorPrimary: themeName === 'warm' ? '#c65d2e' : '#2476d2',
          borderRadius: 8,
          motionDurationMid: '0.25s',
        },
      }}
    >
      <InspectionContext.Provider value={openInspection}>
      <Layout className={`app-shell ${themeClass}`}>
        <Inspectable docId="header" label="HEADER" onFocusDoc={focusDoc} learningMode={learningMode} className="header-wrap">
          <Header className="app-header">
            <div className="brand"><Blocks size={24} /><span>Laboratório de Componentes Web</span></div>
            <Input.Search className="global-search" placeholder="Pesquisar componente" />
            <Space>
              <Tooltip title="Modo aprendizado"><Switch checked={learningMode} onChange={setLearningMode} /></Tooltip>
              <Segmented
                value={themeName}
                onChange={(value) => setThemeName(value as ThemeName)}
                options={[
                  { label: <Sun size={16} />, value: 'warm' },
                  { label: <Gauge size={16} />, value: 'cold' },
                  { label: <Moon size={16} />, value: 'dark' },
                ]}
              />
              <Badge count={3}><Button icon={<Bell size={17} />} /></Badge>
              <Avatar icon={<User size={18} />} />
            </Space>
          </Header>
        </Inspectable>
        <Layout>
          <Inspectable docId="sidebar" label="SIDEBAR" onFocusDoc={focusDoc} learningMode={learningMode} className="sider-wrap">
            <Sider className="app-sider" collapsible collapsed={collapsed} onCollapse={setCollapsed} width={248}>
              <Menu selectedKeys={[section]} mode="inline" items={menuItems} onClick={({ key }) => setSection(key as DemoSection)} />
            </Sider>
          </Inspectable>
          <Content className="app-content">
            <div className="content-toolbar">
              <Breadcrumb items={[{ title: 'Início' }, { title: section }, { title: selectedDoc.name }]} />
              <Space>
                <Button icon={<PanelLeft size={16} />} onClick={() => setInspectOpen(true)}>Modo inspeção</Button>
                <Button type="primary" icon={<Copy size={16} />} onClick={copyPrompt}>Gerar Prompt</Button>
              </Space>
            </div>
            {page}
          </Content>
          <DocumentationPanel doc={selectedDoc} onCopyPrompt={copyPrompt} />
        </Layout>
        <Drawer title={`Inspeção: ${selectedDoc.name}`} open={inspectOpen} onClose={() => setInspectOpen(false)} width={620}>
          <Space direction="vertical" size="middle" className="inspection">
            <Alert type="info" showIcon message={selectedDoc.purpose} />
            {[
              ['Nome completo', selectedDoc.technicalName],
              ['Descrição', selectedDoc.purpose],
              ['Categoria', selectedDoc.category],
              ['Biblioteca utilizada', selectedDoc.library],
              ['Exemplo React', selectedDoc.reactCode],
              ['Exemplo Ant Design', selectedDoc.antCode],
              ['Exemplo HTML', selectedDoc.htmlCode],
              ['Exemplo CSS', selectedDoc.cssCode],
              ['Exemplo TypeScript', selectedDoc.tsCode],
            ].map(([title, value]) => (
              <div key={title}>
                <strong>{title}</strong>
                <pre><code>{value}</code></pre>
              </div>
            ))}
          </Space>
        </Drawer>
      </Layout>
      </InspectionContext.Provider>
    </ConfigProvider>
  );
}
