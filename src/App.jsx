import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Calculator, 
  DollarSign, 
  PieChart as PieChartIcon, 
  Plus, 
  Trash2, 
  FileText,
  AlertCircle,
  Upload,
  Search,
  X,
  Settings,
  Activity,
  CheckCircle,
  Clock,
  AlertTriangle,
  HelpCircle,
  Info,
  Calendar,
  UserMinus 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// --- Componentes UI Básicos ---
const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-md border border-slate-200 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", ...props }) => {
  const baseStyles = "px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2 justify-center";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
    outline: "border border-slate-300 text-slate-600 hover:bg-slate-50"
  };
  return (
    <button onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    <input className="border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full" {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    <select className="border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white w-full" {...props}>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// --- Componente Tooltip Personalizado ---
const InfoTooltip = ({ text }) => (
  <div className="group relative inline-flex items-center ml-2">
    <Info size={14} className="text-slate-400 cursor-help hover:text-blue-600 transition-colors" />
    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] leading-tight rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 text-center shadow-lg pointer-events-none">
      {text}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
    </div>
  </div>
);

// --- Función Auxiliar: Parseo de Fechas ---
const parseDate = (dateStr) => {
  if (!dateStr) return '';
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
  const parts = dateStr.split(/[\/\-\.]/);
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
    return `${year}-${month}-${day}`;
  }
  return '';
};

export default function App() {
  const [activeTab, setActiveTab] = useState('workers'); 
  const [showImportModal, setShowImportModal] = useState(false);
  const currentYear = new Date().getFullYear();

  // --- Estado: Perfiles Base (Actualizado con Zonas Lima/Provincia) ---
  const [profiles, setProfiles] = useState([
    { id: 'admin', name: 'Administrativo', frequency: 2, costPreLima: 150, costPerLima: 150, costRetLima: 150, costPreProv: 180, costPerProv: 180, costRetProv: 180 },
    { id: 'op1', name: 'Personal 1', frequency: 1, costPreLima: 280, costPerLima: 250, costRetLima: 200, costPreProv: 300, costPerProv: 280, costRetProv: 230 },
    { id: 'op2', name: 'Personal 2', frequency: 1, costPreLima: 450, costPerLima: 400, costRetLima: 350, costPreProv: 480, costPerProv: 430, costRetProv: 380 },
  ]);

  // --- Estado: Reglas de Exámenes Adicionales ---
  const [additionalRules, setAdditionalRules] = useState([
    { id: 1, name: 'Parasitológico Simple en Heces', profileId: 'op1', keywords: 'cocina', cost: 0 },
    { id: 2, name: 'Anti-VHA (IgM)', profileId: 'op1', keywords: 'cocina', cost: 0 },
    { id: 3, name: 'Perfil Hepático Completo', profileId: 'op1', keywords: 'cocina,salud', cost: 0 },
    { id: 4, name: 'Pack Hepatitis B/C + HIV', profileId: 'op1', keywords: 'salud', cost: 0 },
    { id: 5, name: 'Rx Columna Lumbosacra (F/L)', profileId: 'op1', keywords: 'limpieza,servicios generales,cocina', cost: 0 },
    { id: 6, name: 'Frotis faríngeo', profileId: 'op1', keywords: 'cocina', cost: 0 },
    { id: 7, name: 'BK directo en esputo', profileId: 'op1', keywords: 'cocina', cost: 0 },
    { id: 8, name: 'Test de fatiga y somnolencia - Epworth', profileId: 'op2', keywords: 'operador,conductor', cost: 0 },
    { id: 9, name: 'Psicosensométrico', profileId: 'op2', keywords: 'operador,conductor', cost: 0 },
    { id: 10, name: 'Test de Fobias y Estrés', profileId: 'op2', keywords: 'operador,conductor', cost: 0 },
  ]);

  // --- Estado: Nuevos Ingresos ---
  const [newHires, setNewHires] = useState({
    'admin_lima': 0, 'admin_prov': 0,
    'op1_lima': 10, 'op1_prov': 0,
    'op2_lima': 0, 'op2_prov': 0
  });

  // --- Estado: Retiros ---
  const [retirements, setRetirements] = useState({
    'admin_lima': 0, 'admin_prov': 0,
    'op1_lima': 0, 'op1_prov': 0,
    'op2_lima': 0, 'op2_prov': 0
  });

  // --- Estado: Trabajadores ---
  const [workers, setWorkers] = useState([
    { 
      id: 1, name: 'Juan Conductor', profileId: 'op2', lastExamDate: '2025-01-15', docType: 'DNI', docNumber: '10000001', position: 'Conductor de Mina', area: 'Transporte', subArea: 'Ruta', workplace: 'Mina', zona: 'Provincia', gender: 'M', birthDate: '1985-05-20', aptitude: 'APTO', clinic: 'SaludTotal'
    },
    { 
      id: 2, name: 'Maria Cocina', profileId: 'op1', lastExamDate: '2024-02-10', docType: 'DNI', docNumber: '10000002', position: 'Auxiliar de Cocina', area: 'Servicios', subArea: 'Comedor', workplace: 'Campamento', zona: 'Provincia', gender: 'F', birthDate: '1990-08-15', aptitude: 'APTO', clinic: 'SaludTotal'
    },
     { 
      id: 3, name: 'Pedro Limpieza', profileId: 'op1', lastExamDate: '2024-06-20', docType: 'DNI', docNumber: '10000003', position: 'Operario Limpieza', area: 'Servicios', subArea: 'Limpieza', workplace: 'Oficinas', zona: 'Lima', gender: 'M', birthDate: '1992-01-10', aptitude: 'APTO', clinic: 'SaludTotal'
    },
  ]);

  // --- Filtros Agregados ---
  const [filters, setFilters] = useState({
    name: '', docNumber: '', position: '', area: '', subArea: '', workplace: '', aptitude: '', clinic: '', status: '', profileId: '', zona: ''
  });

  // --- Lógica de Cálculo ---
  const calculation = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let totalBudget = 0;
    let dueWorkers = 0; 
    let notDueWorkers = 0;
    
    let countVigentes = 0;
    let countVencidos = 0; 
    let countSinEMO = 0;
    let countPorVencer = 0;
    
    let costByProfile = {};
    let emoCountByProfile = {};
    let workersWithCost = [];

    profiles.forEach(p => {
      costByProfile[p.name] = 0;
      emoCountByProfile[p.name] = { due: 0, new: 0, ret: 0, total: 0 };
    });
    costByProfile['Adicionales'] = 0;

    // 1. Procesar Trabajadores (Base de Datos = Periódico según Zona)
    workers.forEach(worker => {
      const profile = profiles.find(p => p.id === worker.profileId);
      const isLima = worker.zona !== 'Provincia';
      
      const baseCost = profile ? (isLima ? Number(profile.costPerLima || 0) : Number(profile.costPerProv || 0)) : 0;
      const freq = profile ? profile.frequency : 1;

      let additionalCost = 0;
      let appliedRules = [];

      if (profile) {
        additionalRules.forEach(rule => {
          if (rule.profileId === profile.id) {
            const keywords = rule.keywords.split(',').map(k => k.trim().toLowerCase());
            const position = (worker.position || '').toLowerCase();
            const area = (worker.area || '').toLowerCase();
            const match = keywords.some(k => position.includes(k) || area.includes(k));
            if (match) {
              additionalCost += Number(rule.cost);
              appliedRules.push(rule.name);
            }
          }
        });
      }

      const totalWorkerCost = baseCost + additionalCost;
      const lastExam = new Date(worker.lastExamDate);
      const hasEMO = worker.lastExamDate && !isNaN(lastExam.getTime()); 
      
      let statusDetailed = '';
      let isBudgetDue = false;

      if (!hasEMO) {
         countSinEMO++;
         statusDetailed = 'Sin EMO';
         isBudgetDue = true; 
      } else {
        const expirationDate = new Date(lastExam);
        expirationDate.setFullYear(expirationDate.getFullYear() + freq);
        
        const diffTime = expirationDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (expirationDate < today) {
            statusDetailed = 'Vencido';
            countVencidos++;
            isBudgetDue = true;
        } else {
            if (diffDays <= 30) {
              statusDetailed = 'Programar EMO';
              countPorVencer++;
            } else {
              statusDetailed = 'Vigente';
              countVigentes++;
            }
            
            const endOfYear = new Date(currentYear, 11, 31);
            if (expirationDate <= endOfYear) {
                isBudgetDue = true;
            } else {
                isBudgetDue = false;
            }
        }
      }

      if (isBudgetDue) {
        totalBudget += totalWorkerCost;
        dueWorkers += 1;
        if (profile) {
          costByProfile[profile.name] += baseCost;
          emoCountByProfile[profile.name].due += 1;
          emoCountByProfile[profile.name].total += 1;
        }
        costByProfile['Adicionales'] += additionalCost;
      } else {
        notDueWorkers += 1;
      }
      
      workersWithCost.push({ 
        ...worker, 
        baseCost, 
        additionalCost, 
        totalCost: isBudgetDue ? totalWorkerCost : 0, 
        appliedRules,
        status: statusDetailed,
        isBudgetDue 
      });
    });

    // 2. Costos de Nuevos Ingresos (Proyección = Pre-Ocupacional según Zona)
    let newHiresCostTotal = 0;
    let newHiresCountTotal = 0;

    profiles.forEach(p => {
        const countLima = newHires[`${p.id}_lima`] || 0;
        const countProv = newHires[`${p.id}_prov`] || 0;
        const costLima = countLima * Number(p.costPreLima || 0);
        const costProv = countProv * Number(p.costPreProv || 0);
        
        newHiresCostTotal += (costLima + costProv);
        newHiresCountTotal += (countLima + countProv);
        
        emoCountByProfile[p.name].new += (countLima + countProv);
        emoCountByProfile[p.name].total += (countLima + countProv);
    });

    // 3. Costos de Retiros (Proyección = Retiro según Zona)
    let retirementCostTotal = 0;
    let retirementCountTotal = 0;

    profiles.forEach(p => {
        const countLima = retirements[`${p.id}_lima`] || 0;
        const countProv = retirements[`${p.id}_prov`] || 0;
        const costLima = countLima * Number(p.costRetLima || 0);
        const costProv = countProv * Number(p.costRetProv || 0);
        
        retirementCostTotal += (costLima + costProv);
        retirementCountTotal += (countLima + countProv);
        
        emoCountByProfile[p.name].ret += (countLima + countProv);
        emoCountByProfile[p.name].total += (countLima + countProv);
    });

    totalBudget += newHiresCostTotal + retirementCostTotal;
    
    if (newHiresCountTotal > 0) costByProfile['Nuevos Ingresos'] = newHiresCostTotal;
    if (retirementCountTotal > 0) costByProfile['Exámenes Retiro'] = retirementCostTotal;

    return { 
        totalBudget, 
        dueWorkers, 
        notDueWorkers, 
        costByProfile, 
        emoCountByProfile,
        workersWithCost, 
        newHiresCost: newHiresCostTotal,
        newHiresCount: newHiresCountTotal,
        retirementCost: retirementCostTotal, 
        retirementCount: retirementCountTotal, 
        stats: {
            vigentes: countVigentes,
            vencidos: countVencidos,
            sinEmo: countSinEMO,
            porVencer: countPorVencer
        }
    };
  }, [workers, profiles, additionalRules, newHires, retirements, currentYear]);

  const chartData = Object.keys(calculation.costByProfile).map(key => ({ name: key, costo: calculation.costByProfile[key] }));
  
  const pieData = [
    { name: 'Vigentes', value: calculation.stats.vigentes },
    { name: 'Programar EMO', value: calculation.stats.porVencer },
    { name: 'Vencidos', value: calculation.stats.vencidos },
    { name: 'Sin EMO', value: calculation.stats.sinEmo },
    { name: 'Nuevos', value: calculation.newHiresCount },
    { name: 'Retiros', value: calculation.retirementCount }
  ].filter(d => d.value > 0);

  const PIE_COLORS = ['#10b981', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6', '#64748b'];

  // --- Modal Importación ---
  const ImportModal = () => {
    const [textData, setTextData] = useState('');
    const handleProcessImport = () => {
      if (!textData.trim()) return;
      const rows = textData.split('\n');
      const firstLine = rows[0];
      const separator = firstLine.includes('\t') ? '\t' : ',';
      const newWorkers = [];
      const headers = rows[0].split(separator).map(h => h.trim().toUpperCase());
      const idxMap = {
        name: headers.findIndex(h => h.includes('NOMBRE') || h.includes('APELLIDO')),
        lastExam: headers.findIndex(h => h.includes('ULTIMA') || h.includes('EMO') || h.includes('FECHA EXAMEN')),
        position: headers.findIndex(h => h.includes('PUESTO') || h.includes('CARGO')),
        docType: headers.findIndex(h => h.includes('TIPO DOC')),
        docNum: headers.findIndex(h => h.includes('NÚMERO') || h.includes('NUMERO')),
        area: headers.findIndex(h => h === 'AREA' || h.includes('ÁREA')),
        subArea: headers.findIndex(h => h.includes('SUB')),
        workplace: headers.findIndex(h => h.includes('LUGAR')),
        zona: headers.findIndex(h => h.includes('ZONA') || h.includes('SEDE') || h.includes('UBICACIÓN')),
        gender: headers.findIndex(h => h.includes('GENERO')),
        birthDate: headers.findIndex(h => h.includes('NAC')),
        aptitude: headers.findIndex(h => h.includes('APTITUD')),
        clinic: headers.findIndex(h => h.includes('CLINICA')),
        duration: headers.findIndex(h => h.includes('DURACION') || h.includes('VIGENCIA') || h.includes('FRECUENCIA') || h.includes('AÑOS')),
      };

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row.trim()) continue;
        const cols = row.split(separator).map(c => c.trim().replace(/^"|"$/g, ''));
        if (cols.length < 2) continue;

        const position = idxMap.position > -1 ? cols[idxMap.position] : '';
        let profileId = '';
        
        const durationVal = idxMap.duration > -1 ? cols[idxMap.duration].toLowerCase() : '';
        if (durationVal.includes('2')) {
           profileId = 'admin';
        } else if (durationVal.includes('1')) {
           const lowerPos = position.toLowerCase();
           if (lowerPos.includes('conductor') || lowerPos.includes('operador') || lowerPos.includes('chofer') || lowerPos.includes('maquinaria')) {
              profileId = 'op2';
           } else {
              profileId = 'op1'; 
           }
        } 

        if (!profileId) {
            const lowerPos = position.toLowerCase();
            if (lowerPos.includes('administrativo') || lowerPos.includes('analista') || lowerPos.includes('asistente') || lowerPos.includes('jefe') || lowerPos.includes('gerente')) {
                profileId = 'admin';
            } else if (lowerPos.includes('conductor') || lowerPos.includes('operador') || lowerPos.includes('chofer')) {
                profileId = 'op2';
            } else {
                profileId = 'op1'; 
            }
        }

        // Determinar Zona
        let zonaVal = idxMap.zona > -1 ? cols[idxMap.zona] : '';
        if (!zonaVal) {
           const locStr = `${idxMap.workplace > -1 ? cols[idxMap.workplace] : ''} ${idxMap.clinic > -1 ? cols[idxMap.clinic] : ''}`.toLowerCase();
           if (locStr.includes('provincia') || locStr.includes('mina') || locStr.includes('campamento')) zonaVal = 'Provincia';
           else zonaVal = 'Lima';
        } else {
           zonaVal = zonaVal.toLowerCase().includes('prov') ? 'Provincia' : 'Lima';
        }

        newWorkers.push({
          id: Date.now() + i,
          name: idxMap.name > -1 ? cols[idxMap.name] : 'Sin Nombre',
          docType: idxMap.docType > -1 ? cols[idxMap.docType] : '',
          docNumber: idxMap.docNum > -1 ? cols[idxMap.docNum] : '',
          position,
          area: idxMap.area > -1 ? cols[idxMap.area] : '',
          subArea: idxMap.subArea > -1 ? cols[idxMap.subArea] : '',
          workplace: idxMap.workplace > -1 ? cols[idxMap.workplace] : '',
          zona: zonaVal,
          gender: idxMap.gender > -1 ? cols[idxMap.gender] : '',
          birthDate: idxMap.birthDate > -1 ? parseDate(cols[idxMap.birthDate]) : '',
          lastExamDate: idxMap.lastExam > -1 ? parseDate(cols[idxMap.lastExam]) : '',
          aptitude: idxMap.aptitude > -1 ? cols[idxMap.aptitude] : '',
          clinic: idxMap.clinic > -1 ? cols[idxMap.clinic] : '',
          profileId
        });
      }
      setWorkers([...workers, ...newWorkers]);
      setShowImportModal(false);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Upload size={24}/> Importar Datos</h3>
            <button onClick={() => setShowImportModal(false)}><X className="text-slate-400 hover:text-slate-600" /></button>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            Asegúrate de que tu Excel tenga una columna llamada "Duración", "Vigencia" o "Frecuencia" para asignar correctamente Administrativos (2 años) vs Operativos (1 año).
          </p>
          <textarea className="w-full h-64 border border-slate-300 rounded-lg p-3 font-mono text-xs" placeholder="Pega aquí los datos de tu Excel (incluyendo encabezados)..." value={textData} onChange={(e) => setTextData(e.target.value)}></textarea>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="secondary" onClick={() => setShowImportModal(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleProcessImport}>Procesar</Button>
          </div>
        </div>
      </div>
    );
  };

  // --- Funciones de Renderizado ---
  
  const renderAdditionalRulesView = () => (
    <div className="space-y-6 animate-fade-in">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
           <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><Activity size={24} /></div>
           <div>
             <h3 className="text-lg font-bold text-slate-800">Exámenes Adicionales por Puesto</h3>
             <p className="text-sm text-slate-500">Configura los costos extras que se suman automáticamente según el puesto.</p>
           </div>
        </div>
        
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex gap-3 items-start">
          <AlertCircle className="text-amber-600 mt-1 flex-shrink-0" size={18} />
          <div className="text-sm text-amber-800">
            <p className="font-bold">¿Cómo funciona?</p>
            <p>El sistema busca las "Palabras Clave" en el puesto del trabajador. Si encuentra coincidencia, suma el costo al perfil base.</p>
            <p className="mt-1">Ejemplo: Si Puesto es "Auxiliar de <strong>Cocina</strong>", se activarán las reglas que tengan "cocina".</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="px-4 py-3">Nombre Examen / Pack</th>
                <th className="px-4 py-3">Aplica a Perfil</th>
                <th className="px-4 py-3">Palabras Clave (Puesto/Area)</th>
                <th className="px-4 py-3 w-32">Costo Unitario (S/)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {additionalRules.map((rule, idx) => (
                <tr key={rule.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{rule.name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      rule.profileId === 'op1' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {profiles.find(p => p.id === rule.profileId)?.name || rule.profileId}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{rule.keywords}</td>
                  <td className="px-4 py-3">
                    <input 
                      type="number" 
                      className="w-full border border-slate-300 rounded px-2 py-1 text-right focus:ring-2 focus:ring-purple-500 outline-none"
                      value={rule.cost}
                      onChange={(e) => {
                        const newRules = [...additionalRules];
                        newRules[idx].cost = Number(e.target.value);
                        setAdditionalRules(newRules);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );

  const renderWorkersView = () => {
    const getOptions = (field) => {
      const values = workers.map(w => w[field]).filter(val => val && val.trim() !== '');
      return [...new Set(values)].sort();
    };

    const filteredWorkers = workers.filter(w => {
      const workerStatus = calculation.workersWithCost.find(wc => wc.id === w.id)?.status || '';
      
      const matchesText = (field, filter) => (w[field] || '').toLowerCase().includes(filter.toLowerCase());
      const matchesSelect = (field, filter) => filter === '' || (w[field] || '') === filter;

      return (
        matchesText('name', filters.name) &&
        matchesText('docNumber', filters.docNumber) &&
        matchesText('lastExamDate', filters.lastExamDate || '') && 
        matchesSelect('position', filters.position) &&
        matchesSelect('area', filters.area) &&
        matchesSelect('workplace', filters.workplace) &&
        matchesSelect('clinic', filters.clinic) &&
        (filters.status === '' || workerStatus === filters.status) &&
        (filters.profileId === '' || w.profileId === filters.profileId) &&
        (filters.zona === '' || w.zona === filters.zona)
      );
    });

    const handleFilterChange = (field, value) => setFilters(prev => ({ ...prev, [field]: value }));

    const statusOptions = ['Vigente', 'Vencido', 'Sin EMO', 'Programar EMO'].map(s => ({ value: s, label: s }));
    const profileOptions = profiles.map(p => ({ value: p.id, label: p.name }));
    const zonaOptions = [{value: 'Lima', label: 'Lima'}, {value: 'Provincia', label: 'Provincia'}];

    const renderFilterHeader = ({ label, field, width = "w-32", type = "text", customOptions = null }) => {
      const options = customOptions ? customOptions : (type === 'select' ? getOptions(field) : []);

      return (
        <th key={field} className={`px-4 py-3 bg-slate-50 text-left align-top min-${width} sticky top-0 z-10 border-b border-slate-200 shadow-sm`}>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{label}</span>
            <div className="relative">
              {type === 'select' ? (
                <select
                  className="w-full text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500 bg-white"
                  value={filters[field] || ''}
                  onChange={(e) => handleFilterChange(field, e.target.value)}
                >
                  <option value="">Todos</option>
                  {customOptions ? 
                    customOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>) :
                    options.map((opt, idx) => <option key={idx} value={opt}>{opt}</option>)
                  }
                </select>
              ) : (
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Buscar..." 
                    className="w-full text-xs border border-slate-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                    value={filters[field] || ''}
                    onChange={(e) => handleFilterChange(field, e.target.value)}
                  />
                  <Search size={12} className="absolute right-2 top-1.5 text-slate-400" />
                </div>
              )}
            </div>
          </div>
        </th>
      );
    };

    return (
      <div className="space-y-4 animate-fade-in h-full flex flex-col">
        <Card className="p-4 flex-shrink-0">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Base de Datos de Trabajadores</h3>
              <p className="text-xs text-slate-500">Mostrando {filteredWorkers.length} registros</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setWorkers([])} variant="outline" className="text-red-600 border-red-200"><Trash2 size={16} /> Limpiar</Button>
              <Button onClick={() => setShowImportModal(true)} variant="success"><Upload size={18} /> Importar Excel</Button>
            </div>
          </div>
        </Card>

        <Card className="flex-1 flex flex-col overflow-hidden border-0 shadow-none">
          <div className="overflow-auto flex-1 max-h-[calc(100vh-280px)] border border-slate-200 rounded-lg bg-white relative">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 bg-slate-50 text-center w-16 sticky top-0 z-20 border-b">#</th>
                  {renderFilterHeader({ label: "Nombres", field: "name", width: "w-48", type: "text" })}
                  {renderFilterHeader({ label: "DNI", field: "docNumber", width: "w-24", type: "text" })}
                  {renderFilterHeader({ label: "Puesto", field: "position", width: "w-40", type: "select" })}
                  {renderFilterHeader({ label: "Área", field: "area", width: "w-32", type: "select" })}
                  {renderFilterHeader({ label: "Lugar", field: "workplace", width: "w-24", type: "select" })}
                  {/* Nueva cabecera de Zona */}
                  {renderFilterHeader({ label: "Zona", field: "zona", width: "w-24", type: "select", customOptions: zonaOptions })}
                  {renderFilterHeader({ label: "Última EMO", field: "lastExamDate", width: "w-32", type: "text" })}
                  
                  {renderFilterHeader({ label: "Estado", field: "status", width: "w-32", type: "select", customOptions: statusOptions })}
                  {renderFilterHeader({ label: "Perfil", field: "profileId", width: "w-32", type: "select", customOptions: profileOptions })}
                  
                  <th className="px-4 py-3 bg-slate-50 text-left min-w-[120px] sticky top-0 z-20 border-b">
                     <span className="text-xs font-bold text-slate-700 uppercase">Costo Total</span>
                  </th>
                  <th className="px-4 py-3 bg-slate-50 text-left min-w-[180px] sticky top-0 z-20 border-b">
                     <span className="text-xs font-bold text-slate-700 uppercase">Detalle Adicionales</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calculation.workersWithCost
                  .filter(w => filteredWorkers.find(fw => fw.id === w.id))
                  .map((worker) => (
                  <tr key={worker.id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-4 py-2 text-center text-xs text-slate-400 border-r border-slate-100">
                      <button onClick={() => setWorkers(workers.filter(w => w.id !== worker.id))} className="hover:text-red-500"><Trash2 size={14}/></button>
                    </td>
                    <td className="px-4 py-2 font-medium text-slate-800 whitespace-nowrap">{worker.name}</td>
                    <td className="px-4 py-2 text-slate-600">{worker.docNumber}</td>
                    <td className="px-4 py-2 text-slate-600 whitespace-nowrap">{worker.position}</td>
                    <td className="px-4 py-2 text-slate-500">{worker.area}</td>
                    <td className="px-4 py-2 text-slate-500">{worker.workplace}</td>
                    <td className="px-4 py-2">
                       <select 
                          className="text-xs border border-slate-200 rounded p-1 w-full bg-white font-medium"
                          value={worker.zona || 'Lima'}
                          onChange={(e) => {
                            const newWorkers = workers.map(w => w.id === worker.id ? {...w, zona: e.target.value} : w);
                            setWorkers(newWorkers);
                          }}
                       >
                         <option value="Lima">Lima</option>
                         <option value="Provincia">Provincia</option>
                       </select>
                    </td>
                    <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">
                       {worker.lastExamDate}
                    </td>
                    <td className="px-4 py-2">
                       {worker.status === 'Vigente' && <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1"><CheckCircle size={12}/> Vigente</span>}
                       {worker.status === 'Vencido' && <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1"><AlertTriangle size={12}/> Vencido</span>}
                       {worker.status === 'Sin EMO' && <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1"><HelpCircle size={12}/> Sin EMO</span>}
                       {worker.status === 'Programar EMO' && <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1"><Clock size={12}/> Programar</span>}
                    </td>
                    <td className="px-4 py-2">
                       <select 
                          className="text-xs border border-slate-200 rounded p-1 w-full bg-white truncate"
                          value={worker.profileId || ''}
                          onChange={(e) => {
                            const newWorkers = workers.map(w => w.id === worker.id ? {...w, profileId: e.target.value} : w);
                            setWorkers(newWorkers);
                          }}
                       >
                         {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                       </select>
                    </td>
                    <td className="px-4 py-2 font-mono text-right font-bold text-slate-700 border-l border-slate-100 bg-slate-50">
                      {worker.totalCost > 0 ? `S/ ${worker.totalCost}` : <span className="text-slate-400 text-xs">-</span>}
                    </td>
                    <td className="px-4 py-2 text-xs text-slate-500">
                      {worker.appliedRules.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          {worker.appliedRules.map((r, i) => <span key={i} className="bg-purple-100 text-purple-700 px-1 rounded inline-block w-fit">{r}</span>)}
                        </div>
                      ) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredWorkers.length === 0 && <div className="p-8 text-center text-slate-400">Sin resultados.</div>}
          </div>
        </Card>
      </div>
    );
  };

  const renderDashboardView = () => (
    <div className="space-y-6 animate-fade-in">
       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6 border-l-4 border-l-blue-600">
          <div className="text-sm text-slate-500 font-medium uppercase flex items-center">
            Presupuesto Total
            <InfoTooltip text="Suma total de: Trabajadores que les toca examen este año + Exámenes adicionales + Proyección de nuevos ingresos y retiros." />
          </div>
          <h2 className="text-3xl font-bold text-slate-800">S/ {calculation.totalBudget.toLocaleString()}</h2>
        </Card>
        <Card className="p-6 border-l-4 border-l-purple-500">
          <div className="text-sm text-slate-500 font-medium uppercase flex items-center">
            Costo Adicionales
            <InfoTooltip text="Monto acumulado por exámenes específicos derivados de reglas por puesto (ej. Manipulación Alimentos, Altura)." />
          </div>
          <h2 className="text-3xl font-bold text-slate-800">S/ {calculation.costByProfile['Adicionales'].toLocaleString()}</h2>
          <p className="text-xs text-slate-400">Por reglas de puesto</p>
        </Card>
        <Card className="p-6 border-l-4 border-l-emerald-500">
          <div className="text-sm text-slate-500 font-medium uppercase flex items-center">
            Total a Pagar
            <InfoTooltip text="Cantidad de personas a evaluar: Trabajadores programados + Nuevos ingresos + Retiros." />
          </div>
          <h2 className="text-3xl font-bold text-slate-800">{calculation.dueWorkers + calculation.newHiresCount + calculation.retirementCount}</h2>
          <p className="text-xs text-slate-400">Exámenes a realizar</p>
        </Card>
        <Card className="p-6 border-l-4 border-l-amber-500">
          <div className="text-sm text-slate-500 font-medium uppercase flex items-center">
            Proyecciones
            <InfoTooltip text="Presupuesto para Nuevos Ingresos (Pre-Ocupacional) y Retiros Estimados (Examen de Retiro)." />
          </div>
          <h2 className="text-3xl font-bold text-slate-800">S/ {(calculation.newHiresCost + calculation.retirementCost).toLocaleString()}</h2>
          <div className="flex justify-between text-xs text-slate-400 mt-1">
             <span>Nuevos: {calculation.newHiresCount}</span>
             <span>Retiros: {calculation.retirementCount}</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <Card className="p-4 flex items-center gap-3 border-l-4 border-l-green-500">
           <div className="bg-green-100 p-2 rounded-full text-green-600"><CheckCircle size={20} /></div>
           <div className="flex-1">
             <div className="text-xs text-slate-500 font-bold uppercase flex items-center justify-between">
               Vigentes
               <InfoTooltip text="Examen vigente (> 30 días restantes)." />
             </div>
             <h3 className="text-2xl font-bold text-slate-800">{calculation.stats.vigentes}</h3>
           </div>
         </Card>
         
         <Card className="p-4 flex items-center gap-3 border-l-4 border-l-blue-500">
           <div className="bg-blue-100 p-2 rounded-full text-blue-600"><Calendar size={20} /></div>
           <div className="flex-1">
             <div className="text-xs text-slate-500 font-bold uppercase flex items-center justify-between">
               Programar EMO
               <InfoTooltip text="Examen vigente pero vence en 30 días o menos." />
             </div>
             <h3 className="text-2xl font-bold text-slate-800">{calculation.stats.porVencer}</h3>
           </div>
         </Card>

         <Card className="p-4 flex items-center gap-3 border-l-4 border-l-red-500">
           <div className="bg-red-100 p-2 rounded-full text-red-600"><AlertTriangle size={20} /></div>
           <div className="flex-1">
             <div className="text-xs text-slate-500 font-bold uppercase flex items-center justify-between">
               Vencidos
               <InfoTooltip text="Ya pasó de su fecha de duración." />
             </div>
             <h3 className="text-2xl font-bold text-slate-800">{calculation.stats.vencidos}</h3>
           </div>
         </Card>
         <Card className="p-4 flex items-center gap-3 border-l-4 border-l-orange-400">
           <div className="bg-orange-100 p-2 rounded-full text-orange-600"><HelpCircle size={20} /></div>
           <div className="flex-1">
             <div className="text-xs text-slate-500 font-bold uppercase flex items-center justify-between">
               Sin EMO
               <InfoTooltip text="No tiene ninguna aptitud/fecha registrada." />
             </div>
             <h3 className="text-2xl font-bold text-slate-800">{calculation.stats.sinEmo}</h3>
           </div>
         </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 h-80 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-4">EMOs a Realizar por Perfil</h3>
          <div className="flex-1 overflow-auto pr-2 space-y-3">
            {profiles.map(p => {
              const stats = calculation.emoCountByProfile[p.name];
              if (!stats || stats.total === 0) return null;
              return (
                <div key={p.id} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                   <div className="flex justify-between items-center mb-2">
                     <span className="font-bold text-slate-700">{p.name}</span>
                     <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">{stats.total} total</span>
                   </div>
                   <div className="flex justify-between text-xs text-slate-500">
                     <span title="Trabajadores actuales que les toca este año">Periódicos: {stats.due}</span>
                     <span title="Proyección de nuevos ingresos">Nuevos: {stats.new}</span>
                     <span title="Proyección de ceses">Retiros: {stats.ret}</span>
                   </div>
                </div>
              )
            })}
            {Object.values(calculation.emoCountByProfile).every(s => s.total === 0) && (
                <div className="text-sm text-slate-400 text-center mt-8">No hay EMOs programados</div>
            )}
          </div>
        </Card>

        <Card className="p-6 h-80">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Distribución de Costos</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(val) => `S/ ${val}`} />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={150} 
                tick={{ fontSize: 11 }} 
                interval={0}
              />
              <Tooltip formatter={(value) => `S/ ${value.toLocaleString()}`} />
              <Bar dataKey="costo" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-6 h-80">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Estado de la Población</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );

  const renderProfilesView = () => (
    <div className="space-y-6 animate-fade-in">
       <Card className="p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Perfiles Base (Configuración de Costos por Zona)</h3>
        <p className="text-sm text-slate-500 mb-6">Configura los costos diferenciados para cada tipo de examen, separando los precios de Lima y Provincia.</p>
        
        <div className="grid gap-6">
          {profiles.map((profile, index) => (
            <div key={profile.id} className="flex flex-col gap-4 p-4 border rounded-lg bg-slate-50">
              {/* Información General del Perfil */}
              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="flex-1 w-full"><Input label="Perfil" value={profile.name} onChange={(e) => {const n = [...profiles]; n[index].name=e.target.value; setProfiles(n)}}/></div>
                <div className="w-full md:w-48"><Select label="Frecuencia" value={profile.frequency} options={[{value:1, label:'Anual'}, {value:2, label:'Bianual'}]} onChange={(e) => {const n = [...profiles]; n[index].frequency=Number(e.target.value); setProfiles(n)}}/></div>
              </div>
              
              {/* Fila de Costos - LIMA */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-white p-3 rounded border border-blue-100">
                <div className="font-bold text-sm text-blue-700 flex items-center h-full">Sede: LIMA</div>
                <Input label="Pre-Ocupacional" type="number" value={profile.costPreLima} onChange={(e) => {const n = [...profiles]; n[index].costPreLima=Number(e.target.value); setProfiles(n)}}/>
                <Input label="Periódico" type="number" value={profile.costPerLima} onChange={(e) => {const n = [...profiles]; n[index].costPerLima=Number(e.target.value); setProfiles(n)}}/>
                <Input label="Retiro" type="number" value={profile.costRetLima} onChange={(e) => {const n = [...profiles]; n[index].costRetLima=Number(e.target.value); setProfiles(n)}}/>
              </div>

              {/* Fila de Costos - PROVINCIA */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-white p-3 rounded border border-amber-100">
                <div className="font-bold text-sm text-amber-700 flex items-center h-full">Sede: PROVINCIA</div>
                <Input label="Pre-Ocupacional" type="number" value={profile.costPreProv} onChange={(e) => {const n = [...profiles]; n[index].costPreProv=Number(e.target.value); setProfiles(n)}}/>
                <Input label="Periódico" type="number" value={profile.costPerProv} onChange={(e) => {const n = [...profiles]; n[index].costPerProv=Number(e.target.value); setProfiles(n)}}/>
                <Input label="Retiro" type="number" value={profile.costRetProv} onChange={(e) => {const n = [...profiles]; n[index].costRetProv=Number(e.target.value); setProfiles(n)}}/>
              </div>
            </div>
          ))}
        </div>
      </Card>

       <Card className="p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Proyección de Nuevos Ingresos</h3>
        <p className="text-sm text-slate-500 mb-4">Ingresa la cantidad de personas nuevas. Se usará el costo <strong>Pre-Ocupacional</strong> de la zona que elijas.</p>
        
        <div className="grid gap-4">
           <div className="hidden md:flex font-bold text-xs text-slate-500 uppercase border-b pb-2 gap-4">
              <div className="flex-1">Perfil</div>
              <div className="w-48 text-center bg-blue-50 rounded px-2 text-blue-700">LIMA</div>
              <div className="w-48 text-center bg-amber-50 rounded px-2 text-amber-700">PROVINCIA</div>
           </div>
           {profiles.map(p => (
             <div key={p.id} className="flex flex-col md:flex-row items-center gap-4 py-3 border-b border-slate-50 hover:bg-slate-50">
                <div className="flex-1 font-medium text-slate-700 w-full">{p.name}</div>
                
                {/* Inputs LIMA */}
                <div className="flex items-center justify-between gap-2 w-full md:w-48 bg-blue-50/50 p-2 rounded">
                   <span className="text-xs text-slate-500 font-mono">S/ {p.costPreLima}</span>
                   <div className="w-20"><Input style={{textAlign: 'center'}} type="number" min="0" placeholder="Cant." value={newHires[`${p.id}_lima`] || ''} onChange={(e) => setNewHires({...newHires, [`${p.id}_lima`]: Number(e.target.value)})} /></div>
                </div>

                {/* Inputs PROVINCIA */}
                <div className="flex items-center justify-between gap-2 w-full md:w-48 bg-amber-50/50 p-2 rounded">
                   <span className="text-xs text-slate-500 font-mono">S/ {p.costPreProv}</span>
                   <div className="w-20"><Input style={{textAlign: 'center'}} type="number" min="0" placeholder="Cant." value={newHires[`${p.id}_prov`] || ''} onChange={(e) => setNewHires({...newHires, [`${p.id}_prov`]: Number(e.target.value)})} /></div>
                </div>
             </div>
           ))}
           <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
              <div className="font-bold text-slate-800">Total Proyectado:</div>
              <div className="text-right">
                 <div className="text-xl font-bold text-blue-600">S/ {calculation.newHiresCost.toLocaleString()}</div>
                 <div className="text-xs text-slate-500">{calculation.newHiresCount} personas</div>
              </div>
           </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Proyección de Exámenes de Retiro</h3>
        <p className="text-sm text-slate-500 mb-4">Ingresa la cantidad estimada de renuncias/ceses. Se usará el costo <strong>Retiro</strong> de la zona respectiva.</p>
        
        <div className="grid gap-4">
           <div className="hidden md:flex font-bold text-xs text-slate-500 uppercase border-b pb-2 gap-4">
              <div className="flex-1">Perfil</div>
              <div className="w-48 text-center bg-blue-50 rounded px-2 text-blue-700">LIMA</div>
              <div className="w-48 text-center bg-amber-50 rounded px-2 text-amber-700">PROVINCIA</div>
           </div>
           {profiles.map(p => (
             <div key={p.id} className="flex flex-col md:flex-row items-center gap-4 py-3 border-b border-slate-50 hover:bg-slate-50">
                <div className="flex-1 font-medium text-slate-700 w-full">{p.name}</div>
                
                {/* Inputs LIMA */}
                <div className="flex items-center justify-between gap-2 w-full md:w-48 bg-blue-50/50 p-2 rounded">
                   <span className="text-xs text-slate-500 font-mono">S/ {p.costRetLima}</span>
                   <div className="w-20"><Input style={{textAlign: 'center'}} type="number" min="0" placeholder="Cant." value={retirements[`${p.id}_lima`] || ''} onChange={(e) => setRetirements({...retirements, [`${p.id}_lima`]: Number(e.target.value)})} /></div>
                </div>

                {/* Inputs PROVINCIA */}
                <div className="flex items-center justify-between gap-2 w-full md:w-48 bg-amber-50/50 p-2 rounded">
                   <span className="text-xs text-slate-500 font-mono">S/ {p.costRetProv}</span>
                   <div className="w-20"><Input style={{textAlign: 'center'}} type="number" min="0" placeholder="Cant." value={retirements[`${p.id}_prov`] || ''} onChange={(e) => setRetirements({...retirements, [`${p.id}_prov`]: Number(e.target.value)})} /></div>
                </div>
             </div>
           ))}
           <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
              <div className="font-bold text-slate-800">Total Retiros:</div>
              <div className="text-right">
                 <div className="text-xl font-bold text-blue-600">S/ {calculation.retirementCost.toLocaleString()}</div>
                 <div className="text-xs text-slate-500">{calculation.retirementCount} personas</div>
              </div>
           </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col overflow-hidden">
      <header className="bg-white border-b border-slate-200 flex-shrink-0 z-30">
        <div className="max-w-[98%] mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white"><FileText size={20} /></div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">Presupuesto SSO {currentYear}</h1>
            </div>
          </div>
          <nav className="flex bg-slate-100 p-1 rounded-lg">
            {[
              { id: 'dashboard', label: 'Resumen', icon: <PieChartIcon size={16} /> },
              { id: 'workers', label: 'Trabajadores', icon: <Users size={16} /> },
              { id: 'profiles', label: 'Perfiles Base', icon: <Settings size={16} /> },
              { id: 'additional', label: 'Exámenes Adicionales', icon: <Activity size={16} /> },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{tab.icon} {tab.label}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-4 max-w-[98%] mx-auto w-full">
        {activeTab === 'dashboard' && renderDashboardView()}
        {activeTab === 'profiles' && renderProfilesView()}
        {activeTab === 'additional' && renderAdditionalRulesView()}
        {activeTab === 'workers' && renderWorkersView()}
      </main>

      {showImportModal && <ImportModal />}
    </div>
  );
}