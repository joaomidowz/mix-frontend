interface HistoryBackgroundProps {
    image: string | null;
    isOpen: boolean;
}

export function HistoryBackground({ image, isOpen }: HistoryBackgroundProps) {
    return (
        <>
            {/* CAMADA 1: IMAGEM */}
            {image && (
                <div 
                    className={`absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out pointer-events-none
                    ${isOpen 
                        ? 'opacity-50 scale-105' 
                        : 'opacity-10 group-hover:opacity-50 scale-100'
                    }`}
                    style={{ backgroundImage: `url(${image})` }} 
                />
            )}
            
            {/* CAMADA 2: DEGRADÊ */}
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent pointer-events-none" />

            {/* CAMADA 3: TINTA PRETA */}
            <div 
                className={`absolute inset-0 bg-zinc-950 transition-opacity duration-500 pointer-events-none 
                ${isOpen 
                    ? 'opacity-40' 
                    : 'opacity-95 group-hover:opacity-60'
                }`} 
            />
        </>
    )
}