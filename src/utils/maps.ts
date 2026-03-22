export const getMapImage = (mapName: string | null) => {
    const normalize = mapName?.toLowerCase().trim() || 'default';
    
    // Mapeamento: Nome do Banco (normalizado) -> Caminho na pasta public
    const mapImages: Record<string, string> = {
        'mirage': '/maps/mirage.jpg',
        'inferno': '/maps/inferno.jpg',
        'nuke': '/maps/nuke.jpg',
        'overpass': '/maps/overpass.jpg',
        'vertigo': '/maps/vertigo.jpg',
        'ancient': '/maps/ancient.jpg',
        'anubis': '/maps/anubis.jpg',
        'office': '/maps/office.jpg',
        'dust2': '/maps/dust2.jpg',     
        'dust ii': '/maps/dust2.jpg',   
        'dust 2': '/maps/dust2.jpg',   
        'd2': '/maps/dust2.jpg',      
    };

    return mapImages[normalize] || null; 
}