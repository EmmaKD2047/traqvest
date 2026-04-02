import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent), children: [
        { path: '', redirectTo: 'search', pathMatch: 'full'},
        { path: 'search', loadComponent: () => import('./pages/search/search.component').then(m => m.SearchComponent)},
        { path: 'valuation', loadComponent: () => import('./pages/valuation/valuation.component').then(m => m.ValuationComponent)},
        { path: 'compare', loadComponent: () => import('./pages/compare/compare.component').then(m => m.CompareComponent)},
        { path: 'watchlist', loadComponent: () => import('./pages/watchlist/watchlist.component').then(m => m.WatchlistComponent)}
    ]},
];
