// (C) Copyright 2015 Moodle Pty Ltd.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
// (C) Copyright 2015 Moodle Pty Ltd.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
import { Component, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { CoreModalComponent } from '@classes/modal-component';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CoreSharedModule } from '@/core/shared.module';
import { CoreOpener } from '@static/opener';

@Component({
    selector: 'core-login-inapp-modal',
    templateUrl: 'inapp-modal.html',
    styleUrls: ['inapp-modal.scss'],
    imports: [CoreSharedModule],
    host: {
        '[class.hydrated]': 'true',
    },
})
export class CoreLoginInAppModalComponent extends CoreModalComponent<void> implements OnInit, OnDestroy {

    @Input() url?: string;

    safeUrl?: SafeResourceUrl;

    protected sanitizer = inject(DomSanitizer);

    protected loaded = false;
    protected timeoutId?: number;

    constructor() {
        super();
    }

    ngOnInit(): void {
        if (this.url) {
            // Sanitize for iframe embedding.
            this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.url);

            // If iframe doesn't load within 1.5s (common when embedding is blocked), fallback to system browser.
            this.timeoutId = window.setTimeout(() => {
                if (!this.loaded) {
                    // Open externally and close the modal.
                    CoreOpener.openInBrowser(this.url!);
                    this.close(undefined);
                }
            }, 1500);
        }
    }

    ngOnDestroy(): void {
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
        }
    }

    /** Called when iframe load event fires. */
    onIFrameLoad(): void {
        this.loaded = true;
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
            this.timeoutId = undefined;
        }
    }

    /** Called when iframe load error occurs (or blocked). */
    onIFrameError(): void {
        if (this.url) {
            CoreOpener.openInBrowser(this.url);
        }
        this.close(undefined);
    }

    closeModal(): void {
        this.close(undefined);
    }

    openInBrowser(): void {
        if (!this.url) {
            return;
        }

        CoreOpener.openInBrowser(this.url);
    }

}
