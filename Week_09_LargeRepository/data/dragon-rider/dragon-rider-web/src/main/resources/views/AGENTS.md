# views

- Thymeleaf `view-*.html` pages cover features, properties, home/settings/info, audit, usage and time series; header/navbar/messages and modal files define shared fragments.
- Feature/property forms and modals depend on controller operation names and model variables; chart views include jqPlot scripts and the table views include DataTables.
- Some templates reference external scripts as well as bundled assets. Resource presence does not establish offline browser operation or successful rendering.
