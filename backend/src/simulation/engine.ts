import db from "../database/db.js";
import { broadcastToGame, broadcastToCountry } from "../server.js";

// Simulation runs every 10 seconds for all active games
setInterval(() => {
  const games = db.prepare("SELECT * FROM games WHERE status != 'ENDED'").all();
  
  games.forEach(game => {
    // 1. Process population (births/deaths logic - simplified for MVP)
    const countries = db.prepare("SELECT * FROM countries WHERE gameId = ?").all(game.id);
    
    countries.forEach(country => {
      // Small population growth based on happiness
      const growthRate = country.happiness > 50 ? 1.01 : 0.99;
      const newPop = Math.floor(country.population * growthRate);
      
      db.prepare("UPDATE countries SET population = ? WHERE id = ?").run(newPop, country.id);
      
      // Calculate production and consumption for each resource
      const resources = db.prepare("SELECT * FROM country_resources WHERE countryId = ?").all(country.id);
      
      resources.forEach(cr => {
        // Base production
        const production = cr.productionCapacity;
        // Consumption based on population (e.g. 1 unit per 1M pop)
        const consumption = Math.floor(newPop / 1000000);
        
        const newStockpile = Math.max(0, cr.stockpile + production - consumption);
        db.prepare("UPDATE country_resources SET stockpile = ? WHERE countryId = ? AND resourceType = ?").run(newStockpile, country.id, cr.resourceType);
        
        // Update global demand/supply (simplified)
        const globalRes = db.prepare("SELECT * FROM global_resources WHERE gameId = ? AND resourceType = ?").get(game.id, cr.resourceType);
        if (globalRes) {
          const newSupply = globalRes.totalSupply + production;
          const newDemand = globalRes.totalDemand + consumption;
          // Simple dynamic price adjustment
          let newPrice = globalRes.basePrice;
          if (newDemand > newSupply) newPrice *= 1.1; // Price goes up 10%
          else if (newSupply > newDemand) newPrice *= 0.9; // Price drops 10%
          
          db.prepare("UPDATE global_resources SET currentPrice = ?, totalSupply = ?, totalDemand = ? WHERE gameId = ? AND resourceType = ?").run(newPrice, newSupply, newDemand, game.id, cr.resourceType);
        }
      });
      
      broadcastToCountry(country.id, 'COUNTRY_UPDATED', { countryId: country.id, population: newPop });
    });
    
    broadcastToGame(game.id, 'MARKET_UPDATED', { message: 'Market prices updated.' });
  });
}, 10000);
