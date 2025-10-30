// Load the data
const socialMedia = d3.csv("socialMedia.csv");

// Once the data is loaded, proceed with plotting
socialMedia.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.Likes = +d.Likes;
    });

    // Define the dimensions and margins for the SVG
    let margin = { top: 20, right: 30, bottom: 40, left: 50 };
    let width = 600 - margin.left - margin.right;
    let height = 400 - margin.top - margin.bottom;


    // Create the SVG container
    let svg = d3.select('#boxplot')
                .append('svg')
                .attr('width', width + margin.left + margin.right)
                .attr('height', height + margin.top + margin.bottom)
                .attr("transform", `translate(${margin.left}, ${margin.top})`)
                .style('background', 'lightyellow');

    // Set up scales for x and y axes
    let xScale = d3.scaleBand()
                 .domain([...new Set(data.map(d => d.AgeGroup))])
                 .range([margin.left, width - margin.right])
                 .padding(0.5)

    let yScale = d3.scaleLinear()
                 .domain([d3.min(data, d => d.Likes), d3.max(data, d => d.Likes)])
                 .range([height - margin.bottom, margin.top])
    // You can use the range 0 to 1000 for the number of Likes, or if you want, you can use
    // d3.min(data, d => d.Likes) to achieve the min value and 
    // d3.max(data, d => d.Likes) to achieve the max value
    // For the domain of the xscale, you can list all three age groups or use
    // [...new Set(data.map(d => d.AgeGroup))] to achieve a unique list of the age group
    

    // Add scales
    let xAxis = svg.append('g')
       .attr('transform', `translate(0,${height - margin.bottom})`)
       .call(d3.axisBottom().scale(xScale));
    
    let yAxis = svg.append('g')
       .attr('transform', `translate(${margin.left},0)`)
       .call(d3.axisLeft().scale(yScale))

    // Add x-axis label
    xAxis.append('text')
         .attr('x', 250)
         .attr('y', 30)
         .style('stroke', 'black')
         .text('Age Group');

    // Add y-axis label
     yAxis.append('text')
          .attr('x', 5)
          .attr('y', 10)
          .style('stroke', 'black')
          .text('Likes');


    const rollupFunction = function(groupData) {
        const values = groupData.map(d => d.Likes).sort(d3.ascending);
        const min = d3.min(values); 
        const q1 = d3.quantile(values, 0.25);
        const median = d3.quantile(values, 0.5)
        const q3 = d3.quantile(values, 0.75)
        const max = d3.max(values)
        return {min, q1, median, q3, max};
    };

    // group data by AgeGroup and calculate min, q1, median, q3, max for each groups
    const quantilesByGroups = d3.rollup(data, rollupFunction, d => d.AgeGroup);

    // for each age group, it's getting the quantiles, getting the position on the x axis
    // and the box width for the plot
    quantilesByGroups.forEach((quantiles, AgeGroup) => {
        const x = xScale(AgeGroup);
        const boxWidth = xScale.bandwidth();

        // Draw vertical lines
        svg.append('line')
           .attr('x1', x + boxWidth / 2)
           .attr('x2', x + boxWidth / 2)
           .attr('y1', yScale(quantiles.min))
           .attr('y2', yScale(quantiles.max))
           .attr('stroke', 'black');

        // Draw box
        svg.append('rect')
           .attr('x', x)
           .attr('y', yScale(quantiles.q3))
           .attr('width', boxWidth)
           .attr('height', yScale(quantiles.q1) - yScale(quantiles.q3))
           .attr('stroke', 'black')
           .attr('fill', '#f7f7f7ff');

        // Draw median line
        svg.append('line')
           .attr('x1', x)
           .attr('x2', x + boxWidth)
           .attr('y1', yScale(quantiles.median))
           .attr('y2', yScale(quantiles.median))
           .attr('stroke', 'black');
        
    });
});

// Prepare you data and load the data again. 
// This data should contains three columns, platform, post type and average number of likes. 
const socialMediaAvg = d3.csv("socialMediaAvg.csv");

socialMediaAvg.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.AvgLikes = +d.AvgLikes;
    });

    // Define the dimensions and margins for the SVG
    let margin = { top: 50, right: 150, bottom: 60, left: 60 };
    let width = 800 - margin.left - margin.right;
    let height = 600 - margin.top - margin.bottom;
    

    // Create the SVG container
    let svg = d3.select('#barplot')
                .append('svg')
                .attr('width', width + margin.left + margin.right)
                .attr('height', height + margin.top + margin.bottom)
                .style('background', 'lightyellow');
    
    let g = svg.append('g')
           .attr('transform', `translate(${margin.left}, ${margin.top})`);
    

    // Define four scales
    // Scale x0 is for the platform, which divide the whole scale into 4 parts
    // Scale x1 is for the post type, which divide each bandwidth of the previous x0 scale into three part for each post type
    // Recommend to add more spaces for the y scale for the legend
    // Also need a color scale for the post type

    const x0 = d3.scaleBand()
      .domain(data.map(d => d.Platform))
      .range([0, width])
      .padding(0.2)

    const x1 = d3.scaleBand()
      .domain([...new Set(data.map(d => d.PostType))])
      .range([0, x0.bandwidth()])
      .padding(0.05)

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.AvgLikes)])
      .range([height, 0])

    const color = d3.scaleOrdinal()
      .domain([...new Set(data.map(d => d.PostType))])
      .range(["#1f77b4", "#ff7f0e", "#2ca02c"]);    
         
    // Add scales x0 and y   
    const xScale = g.append('g')
       .attr('transform', `translate(0,${height})`)
       .call(d3.axisBottom(x0));
    
    const yScale = g.append('g')
       .attr('transform', `translate(0,0)`)
       .call(d3.axisLeft(y)); 
    

    // Add x-axis label
    xScale.append('text')
         .attr('x', (width - margin.left - margin.right)/2)
         .attr('y', 40)
         .style('text-anchor', 'middle')
         .style('stroke', 'black')
         .text('Platform');

    // Add y-axis label
    yScale.append('text')
          .attr('transform', 'rotate(-90)')
          .attr('x', - (height - margin.top - margin.bottom)/2)
          .attr('y', -40)
          .style('text-anchor', 'middle')
          .style('stroke', 'black')
          .text('Likes');


  // Group container for bars
    const barGroups = g.selectAll("g.barGroup")
      .data(data)
      .enter()
      .append("g")
      .attr("transform", d => `translate(${x0(d.Platform)},0)`);

  // Draw bars
    barGroups.append("rect")
      .attr('class', 'bar')
      .attr('x',  d => x1(d.PostType))
      .attr('y', d => y(d.AvgLikes))
      .attr('width', x1.bandwidth())
      .attr('height', d => height - y(d.AvgLikes))
      .attr('fill', d => color(d.PostType));

    // Add the legend
    const legend = g.append("g")
      .attr("transform", `translate(${width - 10}, 0)`);

    const types = [...new Set(data.map(d => d.PostType))];
 
    types.forEach((type, i) => {

    // Alread have the text information for the legend. 
    // Now add a small square/rect bar next to the text with different color.
      legend.append("text")
          .attr("x", 20)
          .attr("y", i * 20 + 12)
          .text(type)
          .attr("alignment-baseline", "middle");

      legend.append('rect')
        .attr('x', 0)
        .attr('y', i * 20)
        .attr('width', 15)
        .attr('height', 15)
        .attr('fill', color(type));
  });

});

// Prepare you data and load the data again. 
// This data should contains two columns, date (3/1-3/7) and average number of likes. 

const socialMediaTime = d3.csv("socialMediaTime.csv");

socialMediaTime.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.AvgLikes = +d.AvgLikes;
    });

    // Define the dimensions and margins for the SVG
    let margin = { top: 20, right: 30, bottom: 40, left: 50 };
    let width = 600 - margin.left - margin.right;
    let height = 400 - margin.top - margin.bottom;
    

    // Create the SVG container
    let svg = d3.select('#lineplot')
                .append('svg')
                .attr('width', width + margin.left + margin.right)
                .attr('height', height + margin.top + margin.bottom)
                .style('background', 'lightyellow');

    let g = svg.append('g')
           .attr('transform', `translate(${margin.left}, ${margin.top})`);
    

    // Set up scales for x and y axes  
    const parseDate = d3.timeParse("%m/%d/%Y");
    data.forEach(d => {
        d.DateObj = parseDate(d.Date.split(" ")[0]); 
        d.AvgLikes = +d.AvgLikes;
    });

    let xScale = d3.scaleTime()
               .domain(d3.extent(data, d => d.DateObj))
               .range([margin.left, width - margin.right]);

    let yScale = d3.scaleLinear()
                .domain([0, d3.max(data, d=> d.AvgLikes)])
                .range([height - margin.bottom, margin.top])

    // Draw the axis, you can rotate the text in the x-axis here
    let xAxis = d3.axisBottom(xScale)
              .ticks(d3.timeDay.every(1))
              .tickFormat(d3.timeFormat("%m/%d"));

    svg.append("g")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .call(xAxis);

    let yAxis = d3.axisLeft().scale(yScale);
                  
    svg.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(yAxis);
             

    // Add x-axis label
    svg.append('text')
        .attr('x', width/2)
        .attr('y', height - 5)
        .text('Name')
        .style('text-anchor', 'middle')

    // Add y-axis label
    svg.append('text')
      .attr('x', 0 - height/2)
      .attr('y', 15)
      .text('Rating')
      .style('text-anchor', 'middle')
      .attr('transform', 'rotate(-25)')


    // Draw the line and path. Remember to use curveNatural. 
    let line = d3.line()
             .x(d => xScale(d.DateObj))
             .y(d => yScale(d.AvgLikes))
             .curve(d3.curveNatural)

    let path = svg.append('path')
                  .datum(data)
                  .attr('d', line)
                  .attr('stroke', 'green')
                  .attr('fill', 'none')

});
