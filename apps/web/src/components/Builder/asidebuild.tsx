import { useState, type ReactNode } from "react"
import {
  CATALOG_ITEMS,
  type BuildState,
  type CategoryId,
  type PcComponent,
} from "../../data/ModelsCatalog";



const CpuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" fill="currentColor"viewBox="0 0 16 16">
        <path d="M5 0a.5.5 0 0 1 .5.5V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2A2.5 2.5 0 0 1 14 4.5h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14a2.5 2.5 0 0 1-2.5 2.5v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14A2.5 2.5 0 0 1 2 11.5H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2A2.5 2.5 0 0 1 4.5 2V.5A.5.5 0 0 1 5 0m-.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3zM5 6.5A1.5 1.5 0 0 1 6.5 5h3A1.5 1.5 0 0 1 11 6.5v3A1.5 1.5 0 0 1 9.5 11h-3A1.5 1.5 0 0 1 5 9.5zM6.5 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
    </svg>
);

const RamIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full"fill="currentColor" viewBox="0 0 16 16">
        <path d="M1 3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h4.586a1 1 0 0 0 .707-.293l.353-.353a.5.5 0 0 1 .708 0l.353.353a1 1 0 0 0 .707.293H15a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1zm.5 1h3a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 .5-.5m5 0h3a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 .5-.5m4.5.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5zM2 10v2H1v-2zm2 0v2H3v-2zm2 0v2H5v-2zm3 0v2H8v-2zm2 0v2h-1v-2zm2 0v2h-1v-2zm2 0v2h-1v-2z"/>
    </svg>
);

const MbIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" fill="currentColor"viewBox="0 0 16 16">
        <path d="M11.5 2a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5m2 0a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5m-10 8a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1zm0 2a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1zM5 3a1 1 0 0 0-1 1h-.5a.5.5 0 0 0 0 1H4v1h-.5a.5.5 0 0 0 0 1H4a1 1 0 0 0 1 1v.5a.5.5 0 0 0 1 0V8h1v.5a.5.5 0 0 0 1 0V8a1 1 0 0 0 1-1h.5a.5.5 0 0 0 0-1H9V5h.5a.5.5 0 0 0 0-1H9a1 1 0 0 0-1-1v-.5a.5.5 0 0 0-1 0V3H6v-.5a.5.5 0 0 0-1 0zm0 1h3v3H5zm6.5 7a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5z"/>
        <path d="M1 2a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-2H.5a.5.5 0 0 1-.5-.5v-1A.5.5 0 0 1 .5 9H1V8H.5a.5.5 0 0 1-.5-.5v-1A.5.5 0 0 1 .5 6H1V5H.5a.5.5 0 0 1-.5-.5v-2A.5.5 0 0 1 .5 2zm1 11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1z"/>
    </svg>
);

const GpuIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" fill="currentColor" viewBox="0 0 16 16">
        <path d="M4 8a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0m7.5-1.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3"/>
        <path d="M0 1.5A.5.5 0 0 1 .5 1h1a.5.5 0 0 1 .5.5V4h13.5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5H2v2.5a.5.5 0 0 1-1 0V2H.5a.5.5 0 0 1-.5-.5m5.5 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M9 8a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0"/>
        <path d="M3 12.5h3.5v1a.5.5 0 0 1-.5.5H3.5a.5.5 0 0 1-.5-.5zm4 1v-1h4v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5"/>
    </svg>
);

const RomIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" fill="currentColor" viewBox="0 0 16 16">
        <path d="M4.5 11a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1M3 10.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0"/>
        <path d="M16 11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V9.51c0-.418.105-.83.305-1.197l2.472-4.531A1.5 1.5 0 0 1 4.094 3h7.812a1.5 1.5 0 0 1 1.317.782l2.472 4.53c.2.368.305.78.305 1.198zM3.655 4.26 1.592 8.043Q1.79 8 2 8h12q.21 0 .408.042L12.345 4.26a.5.5 0 0 0-.439-.26H4.094a.5.5 0 0 0-.44.26zM1 10v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1"/>
    </svg>
)

const CasIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-full h-full" fill="currentColor" viewBox="0 0 16 16">
        <path d="M5 0a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V1a1 1 0 0 0-1-1zm.5 14a.5.5 0 1 1 0 1 .5.5 0 0 1 0-1m2 0a.5.5 0 1 1 0 1 .5.5 0 0 1 0-1M5 1.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5M5.5 3h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1"/>
    </svg>
)

const CATEGORIES: { id: CategoryId; name: string; icon: ReactNode }[] = [
  { id: "cpu", name: "Procesadores (CPU)", icon: <CpuIcon /> },
  { id: "gpu", name: "Tarjetas Gráficas (GPU)", icon: <GpuIcon /> },
  { id: "motherboard", name: "Placas Base", icon: <MbIcon /> },
  { id: "ram", name: "Memoria RAM", icon: <RamIcon /> },
  { id: "storage", name: "Almacenamiento", icon: <RomIcon /> },
  { id: "cooler", name: "Refrigeración", icon: <CpuIcon /> },
  { id: "psu", name: "Fuente de Poder", icon: <CpuIcon /> },
  { id: "case", name: "Case", icon: <CasIcon /> },
];

interface CatalogCardProps {
    name: string;
    type?: 'category' | 'component';
    icon?: ReactNode;
    image?: string;
    className?: string;
    onClick?: () => void;
}

export function CatalogCard({ name, type = 'category', icon, image, className = '', onClick }: CatalogCardProps) {
    return (
        <div 
            onClick={onClick}
            // Mejoramos el gradiente, borde y efecto al pasar el mouse
            className={`group p-4 bg-linear-to-b from-zinc-900/80 to-zinc-900/80 rounded-xl cursor-pointer hover:bg-zinc-700 transition-all duration-300 text-zinc-300 hover:text-white flex flex-col items-center justify-center gap-4 aspect-square border border-zinc-700/50 hover:border-blue-500/50 hover:shadow-[0_0_15px_rgba(59,130,246,0.15)] ${className}`} 
        >
            {type === 'category' && icon && (
                <div className="w-14 h-14 text-zinc-400 group-hover:text-blue-400">
                    {icon}
                </div>
            )}
            
            {type === 'component' && image && (
                <div className="w-full aspect-square bg-zinc-950 rounded-lg flex items-center justify-center overflow-hidden border border-zinc-800 group-hover:border-zinc-600 transition-colors">
                    <img src={image} alt={name} className="w-full h-full object-cover" />
                </div>
            )}

            <h3 className="font-medium text-sm text-center leading-tight">{name}</h3>
        </div>
    );
}

export interface AsideProps {
  isOpen: boolean;
  onToggle: () => void;
  build: BuildState;
  onSelectItem: (item: PcComponent) => void;
}

export default function Aside({ isOpen, onToggle, build, onSelectItem }: AsideProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const drawerWidth = "w-96";

  const filteredItems = selectedCategory
    ? CATALOG_ITEMS.filter((item) => item.category === selectedCategory)
    : [];

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className={`absolute top-1/2 -translate-y-1/2 z-50 flex items-center justify-center w-8 h-24 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-400 hover:text-white border-y border-r border-zinc-700/50 rounded-r-xl transition-all duration-300 shadow-2xl cursor-pointer backdrop-blur-md ${
          isOpen ? "left-96" : "left-0"
        }`}
        title={isOpen ? "Ocultar catálogo" : "Mostrar catálogo"}
      >
        <svg
          className={`w-5 h-5 transition-transform duration-300 ${isOpen ? "rotate-180" : "rotate-0"}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <aside
        className={`absolute top-0 left-0 ${drawerWidth} h-full bg-zinc-900/95 backdrop-blur-xl border-r border-zinc-800/50 z-40 transition-transform duration-300 overflow-y-auto shadow-2xl flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="pt-8 px-6 pb-4 sticky top-0 bg-zinc-900/95 backdrop-blur-md z-10 border-b border-zinc-800/50">
          {selectedCategory ? (
            <div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="text-xs text-blue-400 hover:text-blue-300 mb-2 flex items-center gap-1 cursor-pointer"
              >
                ← Volver a categorías
              </button>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {CATEGORIES.find((c) => c.id === selectedCategory)?.name}
              </h2>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Catálogo</h2>
              <p className="text-zinc-400 text-sm mt-1">Selecciona una categoría</p>
            </div>
          )}
        </div>

        <div className="flex-1 pb-8">
          {!selectedCategory ? (
            <div className="grid grid-cols-2 gap-4 p-6">
              {CATEGORIES.map((category) => (
                <CatalogCard
                  key={category.id}
                  type="category"
                  name={category.name}
                  icon={category.icon}
                  onClick={() => setSelectedCategory(category.id)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3 p-6">
              {filteredItems.map((item) => {
                const isEquipped = build[selectedCategory]?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isEquipped
                        ? "bg-blue-600/15 border-blue-500 text-white"
                        : "bg-zinc-950/70 border-zinc-800 hover:border-zinc-600 text-zinc-200"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="text-xs text-zinc-400">{item.brand}</p>
                        <h4 className="font-semibold text-sm">{item.name}</h4>
                      </div>
                      <span className="text-emerald-400 font-bold text-sm">${item.price}</span>
                    </div>
                    {isEquipped && (
                      <span className="inline-block mt-2 text-[11px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                        Equipado
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}