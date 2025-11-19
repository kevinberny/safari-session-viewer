#!/usr/bin/env python3
"""
Demo script to test the Safari Tab Preview Generator with sample URLs.
"""

import sys
from pathlib import Path

# Add src to path
sys.path.insert(0, str(Path(__file__).parent / 'src'))

from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator
from datetime import datetime

def main():
    print("Safari Tab Preview Generator - Demo Test")
    print("=" * 60)
    print()

    # Sample tab data
    sample_tabs = [
        {
            'url': 'https://example.com',
            'title': 'Example Domain',
            'windowNum': 1,
            'tabNum': 1
        },
        {
            'url': 'https://www.iana.org',
            'title': 'IANA — Internet Assigned Numbers Authority',
            'windowNum': 1,
            'tabNum': 2
        }
    ]

    print(f"Testing with {len(sample_tabs)} sample URLs:")
    for tab in sample_tabs:
        print(f"  - {tab['title']}: {tab['url']}")
    print()

    # Initialize generators
    print("Initializing generators...")
    webarchive_gen = WebarchiveGenerator(output_dir='output')
    document_gen = DocumentGenerator(output_dir='output')

    # Process tabs
    print(f"\nProcessing {len(sample_tabs)} tabs...")
    print("-" * 60)
    results = webarchive_gen.process_tabs_parallel(sample_tabs, max_workers=2)

    # Generate markdown
    print("\nGenerating Markdown document...")
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    md_path = document_gen.generate_markdown(results, timestamp)

    # Print summary
    print("\n" + "=" * 60)
    print("DEMO TEST COMPLETE")
    print("=" * 60)
    print(f"Processed: {len(results)} tabs")
    print(f"Successful: {sum(1 for r in results if r['webarchive']['success'])}")
    print(f"\nMarkdown output: {md_path}")
    print("\nCheck the output/ directory for:")
    print("  - webarchives/  (web archive files)")
    print("  - thumbnails/   (preview images)")
    print("  - safari_tabs_preview.md (main document)")
    print("=" * 60)

if __name__ == "__main__":
    main()
