#!/usr/bin/env python3
"""
Process each Safari window separately, generating individual documents.

Useful when you want separate archives for different projects or contexts.
"""

import sys
from pathlib import Path
from collections import defaultdict

# Add src to path
sys.path.insert(0, str(Path(__file__).parent.parent / 'src'))

from main import SafariTabCapture
from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator


def main():
    print("Batch Window Processing - Separate Documents per Window")
    print("=" * 60)
    print()
    
    # Get all tabs
    capturer = SafariTabCapture()
    tab_data = capturer.get_safari_tabs()
    tabs = tab_data['tabs']
    
    if not tabs:
        print("No tabs found in Safari.")
        return
    
    # Group tabs by window
    windows = defaultdict(list)
    for tab in tabs:
        windows[tab['windowNum']].append(tab)
    
    print(f"Found {len(windows)} windows with {len(tabs)} total tabs")
    print()
    
    # Process each window separately
    generator = WebarchiveGenerator(output_dir='output')
    doc_gen = DocumentGenerator(output_dir='output')
    
    results_summary = []
    
    for window_num in sorted(windows.keys()):
        window_tabs = windows[window_num]
        print(f"Processing Window {window_num} ({len(window_tabs)} tabs)...")
        print("-" * 60)
        
        # Process tabs
        results = generator.process_tabs_parallel(window_tabs, max_workers=5)
        
        # Generate document
        md_path = doc_gen.generate_markdown(
            results,
            tab_data['timestamp'],
            output_filename=f"window_{window_num}.md"
        )
        
        successful = sum(1 for r in results if r['webarchive']['success'])
        print(f"  ✓ Processed: {successful}/{len(window_tabs)} successful")
        print(f"  ✓ Document: {md_path}")
        print()
        
        results_summary.append({
            'window': window_num,
            'total': len(window_tabs),
            'successful': successful,
            'document': md_path
        })
    
    # Print summary
    print("=" * 60)
    print("BATCH PROCESSING COMPLETE")
    print("=" * 60)
    print(f"Total windows: {len(windows)}")
    print(f"Total tabs: {len(tabs)}")
    print()
    print("Window Summary:")
    for summary in results_summary:
        print(f"  Window {summary['window']}: "
              f"{summary['successful']}/{summary['total']} successful")
        print(f"    → {summary['document']}")
    print("=" * 60)


if __name__ == "__main__":
    main()
