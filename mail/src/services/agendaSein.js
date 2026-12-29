// SPDX-License-Identifier: AGPL-3.0-or-later
// Seintje aan het agendapaneel dat er iets in de agenda veranderd is.
import { reactive } from 'vue'

// `bron` zegt wie het seintje gaf ('agenda' of 'mail'), zodat niemand op zijn eigen seintje ververst.
export const agendaVerversen = reactive({ teller: 0, bron: '' })
