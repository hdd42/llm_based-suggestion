/**
 * Metrics Service
 * Database queries for LLM performance metrics
 */

import { getDatabase } from './db';
import type { LLMMetrics } from './types';

export interface MetricsOverview {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  totalCost: number;
  avgLatency: number;
  avgTTFT: number;
  totalTokens: number;
  successRate: number;
}

export interface ModelMetrics {
  model: string;
  calls: number;
  avgLatency: number;
  avgTTFT: number;
  totalCost: number;
  avgTokens: number;
  successRate: number;
}

/**
 * Get overall metrics overview
 */
export function getMetricsOverview(modelFilter?: string, strategyFilter?: string): MetricsOverview {
  const db = getDatabase();

  let query = `
    SELECT
      COUNT(*) as totalCalls,
      SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) as successfulCalls,
      SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) as failedCalls,
      SUM(estimated_cost_usd) as totalCost,
      AVG(total_latency_ms) as avgLatency,
      AVG(time_to_first_token_ms) as avgTTFT,
      SUM(total_tokens) as totalTokens
    FROM llm_metrics
    WHERE 1=1
  `;

  const params: any[] = [];

  if (modelFilter) {
    query += ` AND model = ?`;
    params.push(modelFilter);
  }

  if (strategyFilter) {
    query += ` AND strategy = ?`;
    params.push(strategyFilter);
  }

  const stmt = db.prepare(query);
  const result = stmt.get(...params) as any;

  return {
    totalCalls: result.totalCalls || 0,
    successfulCalls: result.successfulCalls || 0,
    failedCalls: result.failedCalls || 0,
    totalCost: result.totalCost || 0,
    avgLatency: result.avgLatency || 0,
    avgTTFT: result.avgTTFT || 0,
    totalTokens: result.totalTokens || 0,
    successRate: result.totalCalls > 0 ? (result.successfulCalls / result.totalCalls) * 100 : 0,
  };
}

/**
 * Get metrics by model
 */
export function getMetricsByModel(strategyFilter?: string): ModelMetrics[] {
  const db = getDatabase();

  let query = `
    SELECT
      model,
      COUNT(*) as calls,
      AVG(total_latency_ms) as avgLatency,
      AVG(time_to_first_token_ms) as avgTTFT,
      SUM(estimated_cost_usd) as totalCost,
      AVG(total_tokens) as avgTokens,
      AVG(CASE WHEN success = 1 THEN 1.0 ELSE 0.0 END) * 100 as successRate
    FROM llm_metrics
    WHERE 1=1
  `;

  const params: any[] = [];

  if (strategyFilter) {
    query += ` AND strategy = ?`;
    params.push(strategyFilter);
  }

  query += ` GROUP BY model ORDER BY calls DESC`;

  const stmt = db.prepare(query);
  return stmt.all(...params) as ModelMetrics[];
}

/**
 * Get metrics by strategy
 */
export function getMetricsByStrategy(modelFilter?: string): Array<{
  strategy: string;
  calls: number;
  avgLatency: number;
  avgTTFT: number;
  totalCost: number;
  successRate: number;
}> {
  const db = getDatabase();

  let query = `
    SELECT
      strategy,
      COUNT(*) as calls,
      AVG(total_latency_ms) as avgLatency,
      AVG(time_to_first_token_ms) as avgTTFT,
      SUM(estimated_cost_usd) as totalCost,
      AVG(CASE WHEN success = 1 THEN 1.0 ELSE 0.0 END) * 100 as successRate
    FROM llm_metrics
    WHERE 1=1
  `;

  const params: any[] = [];

  if (modelFilter) {
    query += ` AND model = ?`;
    params.push(modelFilter);
  }

  query += ` GROUP BY strategy ORDER BY calls DESC`;

  const stmt = db.prepare(query);
  return stmt.all(...params) as any[];
}

/**
 * Get metrics by attribute
 */
export function getMetricsByAttribute(modelFilter?: string, strategyFilter?: string): Array<{
  attribute: string;
  calls: number;
  avgLatency: number;
  avgTokens: number;
  totalCost: number;
  successRate: number;
}> {
  const db = getDatabase();

  let query = `
    SELECT
      attribute,
      COUNT(*) as calls,
      AVG(total_latency_ms) as avgLatency,
      AVG(total_tokens) as avgTokens,
      SUM(estimated_cost_usd) as totalCost,
      AVG(CASE WHEN success = 1 THEN 1.0 ELSE 0.0 END) * 100 as successRate
    FROM llm_metrics
    WHERE 1=1
  `;

  const params: any[] = [];

  if (modelFilter) {
    query += ` AND model = ?`;
    params.push(modelFilter);
  }

  if (strategyFilter) {
    query += ` AND strategy = ?`;
    params.push(strategyFilter);
  }

  query += ` GROUP BY attribute ORDER BY calls DESC`;

  const stmt = db.prepare(query);
  return stmt.all(...params) as any[];
}

/**
 * Get detailed metrics with pagination
 */
export function getDetailedMetrics(params: {
  page?: number;
  limit?: number;
  model?: string;
  strategy?: string;
  attribute?: string;
  success?: boolean;
}): {
  metrics: LLMMetrics[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
} {
  const db = getDatabase();

  const { page = 1, limit = 50, model, strategy, attribute, success } = params;

  // Build WHERE clause
  const conditions: string[] = [];
  const queryParams: any[] = [];

  if (model) {
    conditions.push('model = ?');
    queryParams.push(model);
  }

  if (strategy) {
    conditions.push('strategy = ?');
    queryParams.push(strategy);
  }

  if (attribute) {
    conditions.push('attribute = ?');
    queryParams.push(attribute);
  }

  if (success !== undefined) {
    conditions.push('success = ?');
    queryParams.push(success ? 1 : 0);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Count total
  const countQuery = `SELECT COUNT(*) as count FROM llm_metrics ${whereClause}`;
  const countResult = db.prepare(countQuery).get(...queryParams) as { count: number };
  const total = countResult.count;

  // Get metrics
  const offset = (page - 1) * limit;
  const query = `
    SELECT * FROM llm_metrics
    ${whereClause}
    ORDER BY start_time DESC
    LIMIT ? OFFSET ?
  `;

  const metrics = db.prepare(query).all(...queryParams, limit, offset) as LLMMetrics[];

  return {
    metrics,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Get cost breakdown by model
 */
export function getCostBreakdown(modelFilter?: string, strategyFilter?: string): Array<{
  model: string;
  totalCost: number;
  percentage: number;
}> {
  const db = getDatabase();

  let whereClause = '';
  const params: any[] = [];

  if (modelFilter || strategyFilter) {
    const conditions: string[] = [];
    if (modelFilter) {
      conditions.push('model = ?');
      params.push(modelFilter);
    }
    if (strategyFilter) {
      conditions.push('strategy = ?');
      params.push(strategyFilter);
    }
    whereClause = `WHERE ${conditions.join(' AND ')}`;
  }

  const query = `
    SELECT
      model,
      SUM(estimated_cost_usd) as totalCost,
      (SUM(estimated_cost_usd) * 100.0 / (SELECT SUM(estimated_cost_usd) FROM llm_metrics ${whereClause})) as percentage
    FROM llm_metrics
    ${whereClause}
    GROUP BY model
    ORDER BY totalCost DESC
  `;

  const stmt = db.prepare(query);
  return stmt.all(...params, ...params) as any[];
}
