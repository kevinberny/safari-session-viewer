#!/usr/bin/env python3
"""
Filter and process specific tabs based on URL patterns.

Example: Archive only GitHub tabs, or only tabs from a specific domain.
"""

import sys
from pathlib import Path

# Add src to path
sys.path.insert(0, str(Path(__file__).parent.parent / 'src'))

from main import SafariTabCapture
from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator


def filter_tabs_by_domain(tabs, domain):
    """Filter tabs that contain a specific domain in their URL."""
    return [tab for tab in tabs if domain in tab['url']]


def filter_tabs_by_pattern(tabs, pattern):
    """Filter tabs whose URL or title matches a pattern."""
    return [
        tab for tab in tabs
        if pattern.lower() in tab['url'].lower() or pattern.lower() in (tab['title'] or '').lower()
    ]


def main():
    # Configuration
    FILTER_DOMAIN = 'github.com'  # Change this to filter by domain
    # FILTER_PATTERN = 'python'   # Or use pattern matching instead
    
    print("Safari Tab Filter - Processing Specific Tabs")
    print("=" * 60)
    print()
    
    # Get all tabs
    capturer = SafariTabCapture()
    tab_data = capturer.get_safari_tabs()
    all_tabs = tab_data['tabs']
    
    print(f"Total tabs found: {len(all_tabs)}")
    
    # Filter tabs
    filtered_tabs = filter_tabs_by_domain(all_tabs, FILTER_DOMAIN)
    # Or use: filtered_tabs = filter_tabs_by_pattern(all_tabs, FILTER_PATTERN)
    
    print(f"Filtered tabs (containing '{FILTER_DOMAIN}'): {len(filtered_tabs)}")
    print()
    
    if not filtered_tabs:
        print("No tabs match the filter criteria.")
        return
    
    # Show filtered tabs
    print("Filtered tabs:")
    for tab in filtered_tabs:
        print(f"  - {tab['title']}: {tab['url']}")
    print()
    
    # Process filtered tabs
    generator = WebarchiveGenerator(output_dir='output')
    print("Processing tabs...")
    results = generator.process_tabs_parallel(filtered_tabs, max_workers=5)
    
    # Generate document
    doc_gen = DocumentGenerator(output_dir='output')
    output_filename = f"filtered_tabs_{FILTER_DOMAIN.replace('.', '_')}.md"
    md_path = doc_gen.generate_markdown(
        results,
        tab_data['timestamp'],
        output_filename=output_filename
    )
    
    print()
    print("=" * 60)
    print("PROCESSING COMPLETE")
    print("=" * 60)
    print(f"Processed: {len(results)} tabs")
    print(f"Successful: {sum(1 for r in results if r['webarchive']['success'])}")
    print(f"Output: {md_path}")
    print("=" * 60)


if __name__ == "__main__":
    main()
