import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// ─── Response shape interfaces ─────────────────────────────────────────────

export interface StockData {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  currency: string;
  exchangeName: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  high52w: number;
  low52w: number;
  history: number[];
  pe: number | null;
  pb: number | null;
  eps: number | null;
  evEbitda: number | null;
  divYield: number;
  divRate: number;
  beta: number | null;
  marketCap: number | null;
  marketCapFormatted: string | null;
  debtToEquity: number | null;
  returnOnEquity: number | null;
  revenueGrowth: number | null;
  description: string | null;
  employees: number | null;
  website: string | null;
}

export interface MetricScore {
  score: number;
  label: string;
}

export interface ValuationData extends StockData {
  fairValue: number | null;
  upside: number | null;
  verdict: 'undervalued' | 'fair' | 'expensive';
  verdictDescription: string;
  overallScore: number;
  scores: {
    pe:       MetricScore;
    pb:       MetricScore;
    beta:     MetricScore;
    dividend: MetricScore;
    evEbitda: MetricScore;
  };
}

export interface ComparisonStock extends ValuationData {
  isWinner: {
    pe:           boolean;
    pb:           boolean;
    divYield:     boolean;
    upside:       boolean;
    overallScore: boolean;
  };
  isBestPick: boolean;
}

export interface Recommendation {
  symbol:       string;
  companyName:  string;
  verdict:      string;
  overallScore: number;
  reasons:      string[];
  summary:      string;
}

export interface ComparisonData {
  stocks:         ComparisonStock[];
  winners:        Record<string, string>;
  recommendation: Recommendation | null;
}

export interface TopPick {
  symbol:        string;
  companyName:   string;
  price:         number;
  change:        number;
  changePercent: number;
  pe:            number | null;
  divYield:      number;
  upside:        number | null;
  overallScore:  number;
  verdict:       string;
}

export interface WatchlistItem {
  symbol:             string;
  companyName:        string;
  sector:             string;
  price:              number;
  change:             number;
  changePercent:      number;
  high52w:            number;
  low52w:             number;
  history:            number[];
  pe:                 number | null;
  divYield:           number;
  marketCapFormatted: string | null;
  upside:             number | null;
  overallScore:       number;
  verdict:            'undervalued' | 'fair' | 'expensive';
}

export interface SearchResult {
  symbol:        string;
  companyName:   string;
  sector:        string;
  price:         number;
  change:        number;
  changePercent: number;
  marketCap:     string | null;
}

interface ApiResponse<T> {
  success: boolean;
  data:    T;
  error?:  string;
}

// ─── Service ───────────────────────────────────────────────────────────────

@Injectable({
  providedIn: 'root',
})
export class StockService {
  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // Unwraps the { success, data } envelope every endpoint returns
  private unwrap<T>(obs: Observable<ApiResponse<T>>): Observable<T> {
    return obs.pipe(map((res) => res.data));
  }

  /**
   * Full stock data — used by the Search & Overview screen.
   * Returns: price, change, 52W range, chart history, PE, PB, EPS,
   * dividend, beta, market cap, company name, sector, description.
   */
  getStock(symbol: string) {
    return this.http.get<any>(`${this.baseUrl}/stock/${symbol}`)
  }

  /**
   * Full valuation — used by the Valuation screen.
   * Returns everything from getStock PLUS:
   * fairValue, upside %, verdict, verdictDescription,
   * overallScore, and individual metric scores for the score grid.
   */
  getValuation(symbol: string): Observable<ValuationData> {
    return this.unwrap(
      this.http.get<ApiResponse<ValuationData>>(`${this.baseUrl}/valuation/${symbol}`)
    );
  }

  /**
   * Side-by-side comparison — used by the Compare screen.
   * Returns evaluated stocks with isWinner flags per metric,
   * plus a recommendation object with the best pick and reasons.
   */
  getComparison(symbols: string[]): Observable<ComparisonData> {
    return this.unwrap(
      this.http.get<ApiResponse<ComparisonData>>(
        `${this.baseUrl}/compare?symbols=${symbols.join(',')}`
      )
    );
  }

  /**
   * Top undervalued picks — used to populate the home screen
   * and watchlist suggestions.
   */
  getTopPicks(limit = 5): Observable<TopPick[]> {
    return this.unwrap(
      this.http.get<ApiResponse<TopPick[]>>(
        `${this.baseUrl}/top-picks?limit=${limit}`
      )
    );
  }

  /**
   * Search by ticker or company name fragment.
   * Used by the search input dropdown as the user types.
   */
  searchStocks(query: string): Observable<SearchResult[]> {
    return this.unwrap(
      this.http.get<ApiResponse<SearchResult[]>>(
        `${this.baseUrl}/search?q=${encodeURIComponent(query)}`
      )
    );
  }

  /**
   * Bulk watchlist refresh — used by the Watchlist screen on load.
   * Fetches all saved tickers in one request with price, verdict,
   * and sparkline history for each.
   */
  getWatchlistBulk(symbols: string[]): Observable<WatchlistItem[]> {
    return this.unwrap(
      this.http.get<ApiResponse<WatchlistItem[]>>(
        `${this.baseUrl}/watchlist/bulk?symbols=${symbols.join(',')}`
      )
    );
  }
}