#!/usr/bin/env python3
"""
Safari Tab Preview Generator

Main orchestration script that captures Safari tabs, creates web archives,
generates thumbnails, and produces Markdown/PDF documents.
"""

import sys
import json
import subprocess
import argparse
import logging
from pathlib import Path
from typing import Dict, List

# Add src directory to path
sys.path.insert(0, str(Path(__file__).parent))

from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class SafariTabCapture:
    """Main orchestrator for Safari tab capture and preview generation."""

    def __init__(
        self,
        output_dir: str = "output",
        max_workers: int = 5,
        timeout: int = 30
    ):
        """
        Initialize the capture system.

        Args:
            output_dir: Directory for output files
            max_workers: Maximum parallel workers for processing
            timeout: Timeout for webarchive creation
        """
        self.output_dir = Path(output_dir)
        self.max_workers = max_workers
        self.timeout = timeout

        # Initialize generators
        self.webarchive_gen = WebarchiveGenerator(
            output_dir=output_dir,
            timeout=timeout
        )
        self.document_gen = DocumentGenerator(output_dir=output_dir)

        # Script path
        self.script_dir = Path(__file__).parent.parent
        self.applescript_path = self.script_dir / "scripts" / "get_tabs_json.scpt"

    def get_safari_tabs(self) -> Dict:
        """
        Get all Safari tabs using AppleScript.

        Returns:
            Dict with timestamp and tabs list

        Raises:
            RuntimeError: If AppleScript execution fails
        """
        logger.info("Fetching Safari tabs via AppleScript...")

        try:
            result = subprocess.run(
                ['osascript', str(self.applescript_path)],
                capture_output=True,
                text=True,
                timeout=30
            )

            if result.returncode != 0:
                raise RuntimeError(f"AppleScript failed: {result.stderr}")

            data = json.loads(result.stdout)
            tab_count = len(data.get('tabs', []))

            logger.info(f"✓ Found {tab_count} tabs")

            return data

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse AppleScript output: {str(e)}")
            raise RuntimeError(f"Invalid JSON from AppleScript: {str(e)}")
        except Exception as e:
            logger.error(f"Failed to get Safari tabs: {str(e)}")
            raise

    def process_tabs(self, tabs: List[Dict]) -> List[Dict]:
        """
        Process all tabs to create webarchives and thumbnails.

        Args:
            tabs: List of tab dicts from AppleScript

        Returns:
            List of processing results
        """
        if not tabs:
            logger.warning("No tabs to process")
            return []

        logger.info(f"Processing {len(tabs)} tabs with {self.max_workers} workers...")

        results = self.webarchive_gen.process_tabs_parallel(
            tabs,
            max_workers=self.max_workers
        )

        # Print summary
        successful = sum(1 for r in results if r['webarchive']['success'])
        logger.info(f"✓ Processing complete: {successful}/{len(tabs)} successful")

        return results

    def generate_documents(
        self,
        results: List[Dict],
        timestamp: str,
        formats: List[str] = ['markdown']
    ) -> Dict[str, str]:
        """
        Generate output documents.

        Args:
            results: Processing results
            timestamp: Capture timestamp
            formats: List of formats to generate ('markdown', 'pdf', 'json')

        Returns:
            Dict mapping format to output file path
        """
        output_files = {}

        # Markdown
        if 'markdown' in formats:
            md_path = self.document_gen.generate_markdown(
                results,
                timestamp,
                output_filename="safari_tabs_preview.md"
            )
            output_files['markdown'] = md_path

        # PDF
        if 'pdf' in formats:
            if 'markdown' not in formats:
                # Generate markdown first
                md_path = self.document_gen.generate_markdown(
                    results,
                    timestamp,
                    output_filename="safari_tabs_preview.md"
                )
                output_files['markdown'] = md_path
            else:
                md_path = output_files['markdown']

            try:
                pdf_path = self.document_gen.generate_pdf(
                    md_path,
                    output_filename="safari_tabs_preview.pdf"
                )
                output_files['pdf'] = pdf_path
            except ImportError:
                logger.warning("PDF generation skipped: weasyprint not installed")
                logger.info("Install with: pip install weasyprint markdown")

        # JSON summary
        if 'json' in formats:
            json_path = self.document_gen.generate_summary_json(
                results,
                timestamp,
                output_filename="processing_summary.json"
            )
            output_files['json'] = json_path

        return output_files

    def run(self, formats: List[str] = ['markdown']) -> Dict:
        """
        Run the complete capture pipeline.

        Args:
            formats: List of output formats to generate

        Returns:
            Dict with status and output file paths
        """
        try:
            # Get Safari tabs
            tab_data = self.get_safari_tabs()
            tabs = tab_data['tabs']
            timestamp = tab_data['timestamp']

            if not tabs:
                logger.warning("No tabs found in Safari")
                return {
                    'success': False,
                    'error': 'No tabs found',
                    'output_files': {}
                }

            # Process tabs
            results = self.process_tabs(tabs)

            # Generate documents
            output_files = self.generate_documents(results, timestamp, formats)

            # Print summary
            print("\n" + "="*60)
            print("SAFARI TAB CAPTURE COMPLETE")
            print("="*60)
            print(f"Timestamp: {timestamp}")
            print(f"Total tabs: {len(tabs)}")
            print(f"Successful: {sum(1 for r in results if r['webarchive']['success'])}")
            print(f"\nOutput files:")
            for format_name, file_path in output_files.items():
                print(f"  {format_name.upper()}: {file_path}")
            print("="*60 + "\n")

            return {
                'success': True,
                'timestamp': timestamp,
                'total_tabs': len(tabs),
                'successful': sum(1 for r in results if r['webarchive']['success']),
                'output_files': output_files
            }

        except Exception as e:
            logger.error(f"Pipeline failed: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'output_files': {}
            }


def main():
    """CLI entry point."""
    parser = argparse.ArgumentParser(
        description='Capture Safari tabs with web previews and generate documents',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  %(prog)s                          # Generate Markdown only
  %(prog)s --format pdf             # Generate PDF only
  %(prog)s --format markdown pdf    # Generate both Markdown and PDF
  %(prog)s --workers 10             # Use 10 parallel workers
  %(prog)s --output ~/Documents     # Custom output directory
        """
    )

    parser.add_argument(
        '--format',
        nargs='+',
        choices=['markdown', 'pdf', 'json'],
        default=['markdown'],
        help='Output format(s) (default: markdown)'
    )

    parser.add_argument(
        '--output',
        default='output',
        help='Output directory (default: output)'
    )

    parser.add_argument(
        '--workers',
        type=int,
        default=5,
        help='Maximum parallel workers (default: 5)'
    )

    parser.add_argument(
        '--timeout',
        type=int,
        default=30,
        help='Timeout for webarchive creation in seconds (default: 30)'
    )

    parser.add_argument(
        '--verbose',
        action='store_true',
        help='Enable verbose logging'
    )

    args = parser.parse_args()

    # Set logging level
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)

    # Run capture
    capturer = SafariTabCapture(
        output_dir=args.output,
        max_workers=args.workers,
        timeout=args.timeout
    )

    result = capturer.run(formats=args.format)

    # Exit with appropriate code
    sys.exit(0 if result['success'] else 1)


if __name__ == "__main__":
    main()
