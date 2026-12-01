# harbor-media

Harbor media on native platforms: large files published and played peer to peer as BitTorrent v2 torrents. The module wraps `hm-ffi` from the harbor-media repository (Rust, through uniffi): a native node that publishes media until each server's node holds every piece, and a loopback HTTP Range endpoint the platform player reads.

`HarborMediaFFI.xcframework` and `Generated/hm_ffi.swift` are build output: run `scripts/hm ios-module` in harbor-media to produce and install them.
