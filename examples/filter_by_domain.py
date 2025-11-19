#!/usr/bin/env python3
"""
Filter Safari Tabs by Domain

Description:
    Captures only tabs matching a specific domain pattern.
    Useful for documenting research on specific websites.

Usage:
    python filter_by_domain.py github.com
    python filter_by_domain.py stackoverflow.com --output ~/GitHub_Research
    python filter_by_domain.py ".*google.*" --regex

Examples:
    # Capture all GitHub tabs
    python filter_by_domain.py github.com
    
    # Capture multiple domains
    python filter_by_domain.py "github.com|gitlab.com" --regex
    
    # Capture with custom output
    python filter_by_domain.py arxiv.org --output ~/Research/ML_Papers
"""

import sys
import argparse
import re
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.main import SafariTabCapture


def filter_tabs_by_domain(domain_pattern, use_regex=False, output_dir=None):
    """
    Filter and process tabs matching a domain pattern.
    
    Args:
        domain_pattern: Domain string or regex pattern
        use_regex: Whether to treat pattern as regex
        output_dir: Custom output directory (optional)
    """
    print(f"🔍 Searching for tabs matching: {domain_pattern}")
    print("")
    
    # Initialize capturer
    capturer = SafariTabCapture(
        output_dir=output_dir or "output"
    )
    
    # Get all tabs
    tab_data = capturer.get_safari_tabs()
    all_tabs = tab_data['tabs']
    
    print(f"📱 Total open tabs: {len(all_tabs)}")
    
    # Filter tabs
    if use_regex:
        pattern = re.compile(domain_pattern, re.IGNORECASE)
        filtered_tabs = [
            tab for tab in all_tabs
            if pattern.search(tab['url'])
        ]
    else:
        filtered_tabs = [
            tab for tab in all_tabs
            if domain_pattern.lower() in tab['url'].lower()
        ]
    
    print(f"✓ Found {len(filtered_tabs)} matching tabs")
    print("")
    
    if not filtered_tabs:
        print("No tabs found matching the pattern.")
        return
    
    # Display matched tabs
    print("Matched tabs:")
    print("-" * 80)
    for tab in filtered_tabs:
        window = tab['windowNum']
        tab_num = tab['tabNum']
        title = tab['title'][:60]  # Truncate long titles
        url = tab['url'][:60]
        print(f"[W{window}:T{tab_num}] {title}")
        print(f"         {url}")
        print("")
    
    # Ask for confirmation
    response = input("Process these tabs? [Y/n]: ").strip().lower()
    if response and response != 'y':
        print("Cancelled.")
        return
    
    # Process filtered tabs
    print("")
    print("Processing tabs...")
    results = capturer.process_tabs(filtered_tabs)
    
    # Generate documents
    output_files = capturer.generate_documents(
        results,
        tab_data['timestamp'],
        formats=['markdown', 'pdf', 'json']
    )
    
    # Print summary
    successful = sum(1 for r in results if r['webarchive']['success'])
    
    print("")
    print("=" * 80)
    print("COMPLETE")
    print("=" * 80)
    print(f"Tabs processed: {len(filtered_tabs)}")
    print(f"Successful: {successful}")
    print(f"Failed: {len(filtered_tabs) - successful}")
    print("")
    print("Output files:")
    for format_name, file_path in output_files.items():
        print(f"  {format_name.upper()}: {file_path}")
    print("=" * 80)


def main():
    parser = argparse.ArgumentParser(
        description='Filter and process Safari tabs by domain',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  %(prog)s github.com
  %(prog)s stackoverflow.com --output ~/Research
  %(prog)s "github.com|gitlab.com" --regex
  %(prog)s ".*arxiv.org.*" --regex --output ~/Papers
        """
    )
    
    parser.add_argument(
        'domain',
        help='Domain to filter (e.g., "github.com")'
    )
    
    parser.add_argument(
        '--regex',
        action='store_true',
        help='Treat domain as regex pattern'
    )
    
    parser.add_argument(
        '--output',
        help='Output directory (default: output)'
    )
    
    args = parser.parse_args()
    
    filter_tabs_by_domain(
        args.domain,
        use_regex=args.regex,
        output_dir=args.output
    )


if __name__ == "__main__":
    main()
