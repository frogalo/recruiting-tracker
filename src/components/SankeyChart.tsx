// src/components/SankeyChart.tsx
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal, sankeyLeft } from 'd3-sankey';
import { ApplicationWithHistory } from '@/src/types/models';

// Define the input data structure for nodes and links
interface SankeyNodeData {
    id: string;
    name: string;
    category: string; // Ensure category is always present for coloring
    value?: number; // d3-sankey will calculate if not provided or sum if provided
}

interface SankeyLinkData {
    source: string; // Input source is an ID string
    target: string; // Input target is an ID string
    value: number;
}

// Extend base types with properties D3-Sankey adds after layout calculation
interface D3SankeyNode extends SankeyNodeData, d3.SankeyNodeExtraProperties {
    value: number; // After layout, nodes will definitely have a calculated 'value'
    x0: number; x1: number; y0: number; y1: number; // Layout coordinates
    // 'category' is already in SankeyNodeData but ensuring it's not optional here
}

interface D3SankeyLink extends SankeyLinkData, d3.SankeyLinkExtraProperties {
    source: D3SankeyNode; // After layout, source/target are transformed into node objects
    target: D3SankeyNode;
    width: number; // Width of the link
}

interface SankeyChartProps {
    applications: ApplicationWithHistory[];
    width?: number;
    height?: number;
}

export const SankeyChart: React.FC<SankeyChartProps> = ({
                                                            applications,
                                                            width = 800,
                                                            height = 400
                                                        }) => {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        const currentSvg = d3.select(svgRef.current);
        currentSvg.selectAll("*").remove(); // Always clear previous drawings

        // Exit early if no applications data
        if (!applications || applications.length === 0) {
            console.log("SankeyChart: No applications data to process.");
            // Optionally, display a message within the SVG area
            currentSvg.append("text")
                .attr("x", width / 2)
                .attr("y", height / 2)
                .attr("text-anchor", "middle")
                .attr("fill", "#6b7280") // text-gray-500
                .style("font-size", "14px")
                .text("No application data available to display chart.");
            return;
        }

        const sankeyData = processSankeyData(applications);

        // Debugging output for processed data
        console.log("SankeyChart Debug: Processed Nodes:", sankeyData.nodes);
        console.log("SankeyChart Debug: Processed Links:", sankeyData.links);

        // Exit if processed data is insufficient for a graph
        if (sankeyData.nodes.length < 2 || sankeyData.links.length === 0) {
            console.warn("SankeyChart: Insufficient processed data (less than 2 nodes or no links) to render Sankey.");
            currentSvg.append("text")
                .attr("x", width / 2)
                .attr("y", height / 2)
                .attr("text-anchor", "middle")
                .attr("fill", "#6b7280")
                .style("font-size", "14px")
                .text("Insufficient data to generate Sankey chart.");
            return;
        }

        const margin = { top: 20, right: 20, bottom: 20, left: 20 };

        // Initialize the Sankey generator with the augmented D3 types
        const sankeyGenerator = sankey<D3SankeyNode, D3SankeyLink>()
            .nodeWidth(26)
            .nodePadding(29)
            .extent([
                [margin.left, margin.top],
                [width - margin.right, height - margin.bottom],
            ])
            .nodeId((d: SankeyNodeData) => d.id) // Tell D3 how to get the ID from your node data
            .nodeAlign(sankeyLeft);

        // Create a mutable copy of the data that the sankey generator will modify directly
        const graphInputData: { nodes: SankeyNodeData[]; links: SankeyLinkData[]; } = {
            nodes: sankeyData.nodes.map(d => ({ ...d })), // Shallow copy to allow mutation by D3
            links: sankeyData.links.map(d => ({ ...d }))  // Shallow copy to allow mutation by D3
        };

        try {
            // Run the sankey layout generator. This will add x, y, width, etc., properties
            // directly to the nodes and links within `graphInputData`.
            sankeyGenerator(graphInputData);
        } catch (e) {
            console.error("SankeyChart Error: Failed to generate layout.", e);
            currentSvg.selectAll("*").remove();
            currentSvg.append("text")
                .attr("x", width / 2)
                .attr("y", height / 2)
                .attr("text-anchor", "middle")
                .attr("fill", "#ef4444") // text-red-500
                .style("font-size", "14px")
                .text("Error rendering Sankey chart. See console.");
            return;
        }

        // Cast the modified data to our D3-augmented types for correct property access
        const nodes = graphInputData.nodes as D3SankeyNode[];
        const links = graphInputData.links as D3SankeyLink[];

        // Final check after layout generation in case an edge case caused empty results
        if (!nodes.length || !links.length) {
            console.warn("SankeyChart: Layout generation resulted in empty nodes or links after processing.");
            currentSvg.selectAll("*").remove();
            currentSvg.append("text")
                .attr("x", width / 2)
                .attr("y", height / 2)
                .attr("text-anchor", "middle")
                .attr("fill", "#6b7280")
                .style("font-size", "14px")
                .text("Unable to generate layout, check your data structure.");
            return;
        }

        // Debugging output after D3 layout has run
        console.log("SankeyChart Debug: Layout Nodes (with D3 properties):", nodes);
        console.log("SankeyChart Debug: Layout Links (with D3 properties):", links);

        // Create color scale
        const color = d3.scaleOrdinal(d3.schemeCategory10);

        // Draw links
        currentSvg.append('g')
            .attr('stroke-opacity', 0.3)
            .attr('fill', 'none') // Links should have no fill
            .selectAll('path')
            .data(links)
            .join('path')
            .attr('d', sankeyLinkHorizontal())
            .attr('stroke-width', (d: D3SankeyLink) => Math.max(1, d.width))
            .attr('stroke', (d: D3SankeyLink) => color(d.source.category)) // Use source node's category for consistent color
            .on('mouseover', function(event, d: D3SankeyLink) {
                d3.select(this).attr('stroke-opacity', 0.6);
                const tooltip = d3.select('body')
                    .append('div')
                    .attr('class', 'sankey-tooltip')
                    .style('position', 'absolute')
                    .style('background', 'rgba(0, 0, 0, 0.8)')
                    .style('color', 'white')
                    .style('padding', '8px')
                    .style('border-radius', '4px')
                    .style('pointer-events', 'none')
                    .style('z-index', '1000')
                    .style('font-size', '12px')
                    .html(`${d.source.name} → ${d.target.name}<br/>Count: ${d.value}`);

                tooltip.style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 10) + 'px');
            })
            .on('mouseout', function() {
                d3.select(this).attr('stroke-opacity', 0.3);
                d3.selectAll('.sankey-tooltip').remove();
            });

        // Draw nodes
        currentSvg.append('g')
            .selectAll('rect')
            .data(nodes)
            .join('rect')
            .attr('x', (d: D3SankeyNode) => d.x0)
            .attr('y', (d: D3SankeyNode) => d.y0)
            .attr('height', (d: D3SankeyNode) => Math.max(0, d.y1 - d.y0)) // Ensure non-negative height
            .attr('width', (d: D3SankeyNode) => (d.x1 - d.x0))
            .attr('fill', (d: D3SankeyNode) => color(d.category))
            .attr('stroke', '#333')
            .attr('stroke-width', 1)
            .on('mouseover', function(event, d: D3SankeyNode) {
                d3.select(this).attr('fill-opacity', 0.8);
                const tooltip = d3.select('body')
                    .append('div')
                    .attr('class', 'sankey-tooltip')
                    .style('position', 'absolute')
                    .style('background', 'rgba(0, 0, 0, 0.8)')
                    .style('color', 'white')
                    .style('padding', '8px')
                    .style('border-radius', '4px')
                    .style('pointer-events', 'none')
                    .style('z-index', '1000')
                    .style('font-size', '12px')
                    .html(`${d.name}<br/>Count: ${d.value}`);

                tooltip.style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 10) + 'px');
            })
            .on('mouseout', function() {
                d3.select(this).attr('fill-opacity', 1);
                d3.selectAll('.sankey-tooltip').remove();
            });

        // Add node labels
        currentSvg.append('g')
            .selectAll('text')
            .data(nodes)
            .join('text')
            .attr('x', (d: D3SankeyNode) => d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6)
            .attr('y', (d: D3SankeyNode) => (d.y1 + d.y0) / 2)
            .attr('dy', '0.35em')
            .attr('text-anchor', (d: D3SankeyNode) => d.x0 < width / 2 ? 'start' : 'end')
            .text((d: D3SankeyNode) => d.name)
            .style('font-family', 'Arial, sans-serif')
            .style('font-size', '12px')
            .style('fill', '#333');

    }, [applications, width, height]); // Depend on applications, width, height

    return (
        <div className="w-full">
            <svg
                ref={svgRef}
                width={width}
                height={height}
                className="border border-gray-200 rounded-lg bg-white"
            />
        </div>
    );
};

// Helper function to process application data for Sankey
function processSankeyData(applications: ApplicationWithHistory[]): { nodes: SankeyNodeData[], links: SankeyLinkData[] } {
    const nodes: SankeyNodeData[] = [];
    const links: SankeyLinkData[] = [];
    const nodeMap = new Map<string, SankeyNodeData>(); // Store full node data for lookup

    // Helper to add node if not exists. Returns the ID of the node.
    const addNode = (id: string, name: string, category: string): string => {
        if (!nodeMap.has(id)) {
            const newNode = { id, name, category };
            nodes.push(newNode);
            nodeMap.set(id, newNode); // Store full node object
        }
        return id;
    };

    // --- Phase 1: Identify and create all potential nodes ---

    // 1. Initial node: Total Applications
    const totalApplicationsId = addNode('total_applications', `Total Apps: ${applications.length}`, 'start');

    // 2. Cover letter split nodes
    const withCoverCount = applications.filter(a => a.has_cover_letter).length;
    const withoutCoverCount = applications.filter(a => !a.has_cover_letter).length;

    const withCoverId = addNode('with_cover', `With CL: ${withCoverCount}`, 'cover_letter');
    const withoutCoverId = addNode('without_cover', `No CL: ${withoutCoverCount}`, 'cover_letter');

    // 3. All unique current status nodes
    const uniqueStatuses = new Set<string>();
    applications.forEach(app => uniqueStatuses.add(app.current_status));

    uniqueStatuses.forEach(status => {
        const statusName = status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
        const count = applications.filter(app => app.current_status === status).length;
        addNode(status, `${statusName}: ${count}`, 'status'); // Status ID is simply the status string
    });

    // 4. Final outcome nodes (Accepted/Declined, distinct from the status itself)
    const acceptedFinalCount = applications.filter(a => a.current_status === 'OFFER_ACCEPTED').length;
    const declinedFinalCount = applications.filter(a => a.current_status === 'OFFER_DECLINED').length;

    if (acceptedFinalCount > 0) {
        addNode('final_accepted', `Accepted: ${acceptedFinalCount}`, 'final_outcome');
    }
    if (declinedFinalCount > 0) {
        addNode('final_declined', `Declined: ${declinedFinalCount}`, 'final_outcome');
    }

    // --- Phase 2: Create links, ensuring source and target nodes exist ---

    // Link from Total to Cover Letter split
    if (withCoverCount > 0 && nodeMap.has(totalApplicationsId) && nodeMap.has(withCoverId)) {
        links.push({ source: totalApplicationsId, target: withCoverId, value: withCoverCount });
    }
    if (withoutCoverCount > 0 && nodeMap.has(totalApplicationsId) && nodeMap.has(withoutCoverId)) {
        links.push({ source: totalApplicationsId, target: withoutCoverId, value: withoutCoverCount });
    }

    // Aggregate counts for links from cover letter paths to each status
    const statusPathAggregates: Record<string, { fromWithCover: number; fromWithoutCover: number }> = {};
    applications.forEach(app => {
        const status = app.current_status;
        if (!statusPathAggregates[status]) {
            statusPathAggregates[status] = { fromWithCover: 0, fromWithoutCover: 0 };
        }
        if (app.has_cover_letter) {
            statusPathAggregates[status].fromWithCover++;
        } else {
            statusPathAggregates[status].fromWithoutCover++;
        }
    });

    Object.entries(statusPathAggregates).forEach(([statusId, counts]) => {
        // Link from 'with_cover' to specific status
        if (counts.fromWithCover > 0 && nodeMap.has(withCoverId) && nodeMap.has(statusId)) {
            links.push({ source: withCoverId, target: statusId, value: counts.fromWithCover });
        }
        // Link from 'without_cover' to specific status
        if (counts.fromWithoutCover > 0 && nodeMap.has(withoutCoverId) && nodeMap.has(statusId)) {
            links.push({ source: withoutCoverId, target: statusId, value: counts.fromWithoutCover });
        }
    });

    // Link from 'OFFER_ACCEPTED' status node to 'final_accepted' outcome node
    if (acceptedFinalCount > 0 && nodeMap.has('OFFER_ACCEPTED') && nodeMap.has('final_accepted')) {
        links.push({ source: 'OFFER_ACCEPTED', target: 'final_accepted', value: acceptedFinalCount });
    }

    // Link from 'OFFER_DECLINED' status node to 'final_declined' outcome node
    if (declinedFinalCount > 0 && nodeMap.has('OFFER_DECLINED') && nodeMap.has('final_declined')) {
        links.push({ source: 'OFFER_DECLINED', target: 'final_declined', value: declinedFinalCount });
    }

    // Filter out any nodes that exist but are not connected by any links.
    // This cleans up the graph and ensures D3-Sankey only processes relevant nodes.
    const linkedNodeIds = new Set<string>();
    links.forEach(link => {
        linkedNodeIds.add(link.source);
        linkedNodeIds.add(link.target);
    });

    const finalNodes = nodes.filter(node => linkedNodeIds.has(node.id));

    return { nodes: finalNodes, links };
}

export default SankeyChart;