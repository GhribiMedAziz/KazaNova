import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-kazanova-logo',
  standalone: true,
  template: `
    <div class="kz-logo" [class.kz-logo-sm]="compact">
      <svg [attr.width]="compact ? 38 : 47" [attr.height]="compact ? 38 : 47" viewBox="0 0 54 54" fill="none" aria-hidden="true">
        <path d="M16 42V18m0 12 15-15M17 28l15 15M28 26l12-11 11 11v17H34" stroke="currentColor" stroke-width="3"></path>
        <circle cx="10" cy="11" r="6" stroke="#B78A46" stroke-width="3"></circle>
        <path d="M10 17v27m0-9h6m-6 6h5" stroke="#B78A46" stroke-width="3"></path>
        <path d="M37 29h4v4h-4zm6 0h4v4h-4zm-6 6h4v4h-4zm6 0h4v4h-4z" fill="#B78A46"></path>
      </svg>
      <div class="kz-wordmark">
        <span class="kz-brand-title">KazaNova</span>
        <span class="kz-brand-sub">AGENCE IMMOBILIÈRE</span>
      </div>
    </div>
  `,
  styles: [`
    .kz-logo {
      display: inline-flex;
      align-items: center;
      gap: 0.62rem;
      color: var(--kz-wine);
    }
    .kz-wordmark {
      display: flex;
      flex-direction: column;
      line-height: 1;
    }
    .kz-brand-title {
      font-family: var(--kz-font-display);
      font-size: 29px;
      letter-spacing: -0.8px;
      color: var(--kz-wine);
    }
    .kz-brand-sub {
      margin-top: 5px;
      font-family: var(--kz-font-sans);
      font-size: 8px;
      font-weight: 600;
      letter-spacing: 3px;
      color: var(--kz-gold);
    }
    .kz-logo-sm .kz-brand-title {
      font-size: 23px;
    }
    .kz-logo-sm .kz-brand-sub {
      font-size: 7px;
      letter-spacing: 2.5px;
    }
  `]
})
export class KazanovaLogoComponent {
  @Input() compact = false;
}
