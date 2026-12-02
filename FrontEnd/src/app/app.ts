import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DialogHostComponent, ToastHostComponent } from '@shared/ui';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastHostComponent, DialogHostComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <router-outlet />
    <app-toast-host />
    <app-dialog-host />
  `,
})
export class App {}
