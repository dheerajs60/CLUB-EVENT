import express from 'express';
import { state } from '../simulation/globalState.js';
import { broadcast } from '../server.js';
import { LoanOffer, TradeOffer } from '../../../src/types.js';

export const tradeRouter = express.Router();

tradeRouter.post('/create', (req, res) => {
  const { fromTeamId, toTeamId, offered, requested, role, isSupplyContract, durationSeconds } = req.body;
  const fromTeam = state.teams.find((t) => t.id === fromTeamId);
  const toTeam = state.teams.find((t) => t.id === toTeamId);

  if (!fromTeam || !toTeam) return res.status(404).json({ error: 'One or both teams not found' });

  // Basic validation that they have the treasury/resources to offer
  if (offered.treasury && fromTeam.stats.treasury < offered.treasury) {
    return res.status(400).json({ error: 'Insufficient treasury funds to offer' });
  }

  // Iterate over physical resources and ensure they have the stockpile
  for (const resourceKey of ['energy', 'food', 'water', 'materials', 'medicine', 'technology'] as const) {
    const amt = offered[resourceKey];
    if (amt && fromTeam.stats.resources[resourceKey].stockpile < amt) {
      return res.status(400).json({ error: `Insufficient ${resourceKey} stockpile to offer` });
    }
  }

  const newTrade: TradeOffer = {
    id: `trade_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    fromTeamId,
    fromTeamName: fromTeam.name,
    toTeamId,
    toTeamName: toTeam.name,
    giverRole: role,
    offered,
    requested,
    isSupplyContract,
    durationSeconds: durationSeconds || 600,
    status: 'PENDING',
    createdAt: Date.now(),
  };

  state.trades.push(newTrade);
  broadcast('STATE_UPDATE');
  
  res.json({ success: true, trade: newTrade });
});

tradeRouter.post('/respond', (req, res) => {
  const { tradeId, accept, teamId } = req.body;
  const trade = state.trades.find((t) => t.id === tradeId);
  if (!trade) return res.status(404).json({ error: 'Trade not found' });

  if (trade.status !== 'PENDING') {
    return res.status(400).json({ error: `Trade is already ${trade.status}` });
  }

  if (trade.toTeamId !== teamId && trade.fromTeamId !== teamId) {
    return res.status(403).json({ error: 'Unauthorized to respond to this trade' });
  }

  if (!accept) {
    trade.status = trade.toTeamId === teamId ? 'DECLINED' : 'CANCELLED';
    trade.resolvedAt = Date.now();
    broadcast('STATE_UPDATE');
    return res.json({ success: true, trade });
  }

  // Verify resources again before final execution
  const fromTeam = state.teams.find((t) => t.id === trade.fromTeamId);
  const toTeam = state.teams.find((t) => t.id === trade.toTeamId);

  if (!fromTeam || !toTeam) {
    return res.status(500).json({ error: 'Teams missing during adjudication' });
  }

  if (!trade.isSupplyContract) {
      if (trade.offered.treasury && fromTeam.stats.treasury < trade.offered.treasury) return res.status(400).json({ error: 'Offering team has insufficient treasury' });
      if (trade.requested.treasury && toTeam.stats.treasury < trade.requested.treasury) return res.status(400).json({ error: 'You have insufficient treasury to fulfill this trade' });

      for (const rKey of ['energy', 'food', 'water', 'materials', 'medicine', 'technology'] as const) {
        if (trade.offered[rKey] && fromTeam.stats.resources[rKey].stockpile < (trade.offered[rKey] as number)) return res.status(400).json({ error: `Offering team insufficient ${rKey}` });
        if (trade.requested[rKey] && toTeam.stats.resources[rKey].stockpile < (trade.requested[rKey] as number)) return res.status(400).json({ error: `You have insufficient ${rKey} to fulfill` });
      }
  }

  if (!trade.isSupplyContract) {
    // Execute the physical transfer
    if (trade.offered.treasury) {
      fromTeam.stats.treasury -= trade.offered.treasury;
      toTeam.stats.treasury += trade.offered.treasury;
    }
    if (trade.requested.treasury) {
      toTeam.stats.treasury -= trade.requested.treasury;
      fromTeam.stats.treasury += trade.requested.treasury;
    }

    for (const rKey of ['energy', 'food', 'water', 'materials', 'medicine', 'technology'] as const) {
      if (trade.offered[rKey]) {
        fromTeam.stats.resources[rKey].stockpile -= trade.offered[rKey] as number;
        toTeam.stats.resources[rKey].stockpile += trade.offered[rKey] as number;
      }
      if (trade.requested[rKey]) {
        toTeam.stats.resources[rKey].stockpile -= trade.requested[rKey] as number;
        fromTeam.stats.resources[rKey].stockpile += trade.requested[rKey] as number;
      }
    }
  } // End of !isSupplyContract block

  trade.status = 'ACCEPTED';
  trade.resolvedAt = Date.now();
  fromTeam.successfulTradesCount = (fromTeam.successfulTradesCount || 0) + 1;
  toTeam.successfulTradesCount = (toTeam.successfulTradesCount || 0) + 1;

  broadcast('STATE_UPDATE');
  res.json({ success: true, trade });
});

// FINANCIAL LOANS
tradeRouter.post('/loans/create', (req, res) => {
  const { lenderTeamId, borrowerTeamId, principal, interestRate, durationSeconds } = req.body;
  
  const lender = state.teams.find((t) => t.id === lenderTeamId);
  const borrower = state.teams.find((t) => t.id === borrowerTeamId);

  if (!lender || !borrower) return res.status(404).json({ error: 'Teams not found' });
  if (lender.stats.treasury < principal) return res.status(400).json({ error: 'Lender has insufficient treasury' });

  const loan: LoanOffer = {
    id: `loan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    lenderTeamId,
    lenderTeamName: lender.name,
    borrowerTeamId,
    borrowerTeamName: borrower.name,
    principal,
    interestRate,
    durationSeconds,
    status: 'PENDING',
    createdAt: Date.now(),
  };

  state.loans.push(loan);
  broadcast('STATE_UPDATE');
  res.json({ success: true, loan });
});

tradeRouter.post('/loans/respond', (req, res) => {
  const { loanId, accept, teamId } = req.body;
  const loan = state.loans.find((l) => l.id === loanId);
  if (!loan) return res.status(404).json({ error: 'Loan not found' });
  if (loan.status !== 'PENDING') return res.status(400).json({ error: 'Loan is not pending' });

  if (loan.borrowerTeamId !== teamId) return res.status(403).json({ error: 'Only the borrower can accept' });

  if (!accept) {
    loan.status = 'REJECTED';
    broadcast('STATE_UPDATE');
    return res.json({ success: true, loan });
  }

  const lender = state.teams.find((t) => t.id === loan.lenderTeamId);
  const borrower = state.teams.find((t) => t.id === loan.borrowerTeamId);

  if (!lender || !borrower) return res.status(500).json({ error: 'Teams missing' });
  if (lender.stats.treasury < loan.principal) return res.status(400).json({ error: 'Lender no longer has sufficient funds' });

  lender.stats.treasury -= loan.principal;
  borrower.stats.treasury += loan.principal;

  loan.status = 'ACTIVE';
  // A sophisticated economy loop would check `expiresAt` and automatically drain the borrower's treasury to pay back. 
  loan.expiresAt = Date.now() + (loan.durationSeconds * 1000);

  broadcast('STATE_UPDATE');
  res.json({ success: true, loan });
});
