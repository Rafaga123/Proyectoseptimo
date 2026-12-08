import Simulador from "../scene/simulator";
import Aside from "../components/Builder/asidebuild";

export default function Builder(){
    return (
        <div className="flex w-full h-screen bg-zinc-950 overflow-hidden text-white">
            
            
            <Aside />
            
            
            <main className="flex-1 relative">
                <Simulador />
                
                
                <div className="absolute top-6 right-6 bg-zinc-900/80 backdrop-blur px-4 py-2 rounded-lg border border-zinc-700">
                    <p className="font-bold text-xl">$1,250.00</p>
                </div>
            </main>
        </div>
    )
}